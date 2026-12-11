package com.dicex.app

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

class DiceFeedbackModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), SensorEventListener {

  private var sensorManager: SensorManager? = null
  private var lastShakeMs: Long = 0L
  private var isListening = false
  private var rollTrack: AudioTrack? = null
  private val rollPcm: ShortArray by lazy {
    buildNaturalDicePcm(doubleArrayOf(0.02, 0.16, 0.34, 0.56, 0.84, 1.18, 1.62, 2.15), 2.35)
  }
  private val settlePcm: ShortArray by lazy {
    buildNaturalDicePcm(doubleArrayOf(0.0), 0.09)
  }

  override fun getName(): String = "DiceFeedbackModule"

  @ReactMethod
  fun addListener(eventName: String) {
    // Required for NativeEventEmitter
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Required for NativeEventEmitter
  }

  @ReactMethod
  fun startShakeDetection() {
    if (isListening) return
    val manager = reactContext.getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return
    val accelerometer = manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER) ?: return
    sensorManager = manager
    manager.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_GAME)
    isListening = true
  }

  @ReactMethod
  fun stopShakeDetection() {
    if (!isListening) return
    sensorManager?.unregisterListener(this)
    isListening = false
  }

  override fun onSensorChanged(event: SensorEvent?) {
    if (event == null || event.sensor.type != Sensor.TYPE_ACCELEROMETER) return
    val gX = event.values[0] / SensorManager.GRAVITY_EARTH
    val gY = event.values[1] / SensorManager.GRAVITY_EARTH
    val gZ = event.values[2] / SensorManager.GRAVITY_EARTH
    val gForce = sqrt(gX * gX + gY * gY + gZ * gZ)

    val now = System.currentTimeMillis()
    if (gForce > 2.15 && now - lastShakeMs > 900) {
      lastShakeMs = now
      reactContext
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit("onDiceShake", Arguments.createMap())
    }
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {
    // No-op
  }

  @ReactMethod
  fun playRollSound() {
    playPcmAsync(rollPcm)
  }

  @ReactMethod
  fun playSettleSound() {
    stopRollSound()
    playPcmAsync(settlePcm)
  }

  @ReactMethod
  fun stopRollSound() {
    try {
      rollTrack?.stop()
      rollTrack?.release()
    } catch (_: Exception) {
    } finally {
      rollTrack = null
    }
  }

  @ReactMethod
  fun triggerImpact(@Suppress("UNUSED_PARAMETER") style: String) {
    // Android uses React Native Vibration API fallback on JS side
  }

  @ReactMethod
  fun getAppVersion(promise: Promise) {
    try {
      val info = reactContext.packageManager.getPackageInfo(reactContext.packageName, 0)
      promise.resolve(info.versionName ?: "0.0.1")
    } catch (_: Exception) {
      promise.resolve("0.0.1")
    }
  }

  private fun buildNaturalDicePcm(offsetsSec: DoubleArray, durationSec: Double): ShortArray {
    val sampleRate = 22050
    val totalSamples = (sampleRate * durationSec).toInt()
    val pcm = ShortArray(totalSamples)
    var rng = -1640531527 // 0x9E3779B9

    for (c in offsetsSec.indices) {
      val startSample = (offsetsSec[c] * sampleRate).toInt()
      val burstLen = (sampleRate * 0.045).toInt()
      val baseFreq = 260.0 + (c % 4) * 55.0
      val gain = 1.0 - c * 0.04

      for (i in 0 until burstLen) {
        val idx = startSample + i
        if (idx >= totalSamples) break
        rng = rng * 1664525 + 1013904223
        val noise = ((rng ushr 16) / 32767.5) - 1.0
        val t = i.toDouble() / sampleRate.toDouble()
        val env = exp(-t * 85.0) * (1.0 - exp(-t * 900.0))
        val woodBody = sin(2.0 * PI * baseFreq * t) * 0.55 +
          sin(2.0 * PI * (baseFreq * 1.48) * t) * 0.25
        val crispNoise = noise * exp(-t * 180.0) * 0.25
        val sample = ((woodBody + crispNoise) * env * gain * 9500.0).toInt()
        val mixed = pcm[idx].toInt() + sample
        pcm[idx] = max(-32767, min(32767, mixed)).toShort()
      }
    }
    return pcm
  }

  private fun playPcmAsync(pcm: ShortArray) {
    Thread {
      try {
        stopRollSound()
        val sampleRate = 22050
        val track = AudioTrack.Builder()
          .setAudioAttributes(
            AudioAttributes.Builder()
              .setUsage(AudioAttributes.USAGE_GAME)
              .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
              .build()
          )
          .setAudioFormat(
            AudioFormat.Builder()
              .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
              .setSampleRate(sampleRate)
              .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
              .build()
          )
          .setBufferSizeInBytes(pcm.size * 2)
          .setTransferMode(AudioTrack.MODE_STATIC)
          .build()

        track.write(pcm, 0, pcm.size)
        track.play()
        rollTrack = track
      } catch (_: Exception) {
      }
    }.start()
  }

  override fun invalidate() {
    stopShakeDetection()
    stopRollSound()
    super.invalidate()
  }
}

