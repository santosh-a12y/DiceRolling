package com.dicex.app

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.media.AudioAttributes
import android.media.SoundPool
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import kotlin.math.sqrt

class DiceFeedbackModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), SensorEventListener {

  private var sensorManager: SensorManager? = null
  private var lastShakeMs: Long = 0L
  private var isListening = false
  private val audioLock = Any()
  private var soundPool: SoundPool? = null
  private var rollSoundId: Int = 0
  private var isRollSoundLoaded = false
  private var pendingPlay = false
  private var activeStreamId: Int = 0

  override fun getName(): String = "DiceFeedbackModule"

  override fun initialize() {
    super.initialize()
    synchronized(audioLock) {
      ensureSoundPoolLocked()
    }
  }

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
    playDiceTune()
  }

  @ReactMethod
  fun playSettleSound() {
    playDiceTune()
  }

  @ReactMethod
  fun stopRollSound() {
    synchronized(audioLock) {
      pendingPlay = false
      val streamId = activeStreamId
      activeStreamId = 0
      if (streamId != 0) {
        try {
          soundPool?.stop(streamId)
        } catch (_: Exception) {
        }
      }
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

  private fun ensureSoundPoolLocked(): SoundPool? {
    soundPool?.let { return it }
    return try {
      val attributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_GAME)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

      val pool = SoundPool.Builder()
        .setMaxStreams(2)
        .setAudioAttributes(attributes)
        .build()

      pool.setOnLoadCompleteListener { loadedPool, sampleId, status ->
        synchronized(audioLock) {
          if (status == 0 && sampleId == rollSoundId && loadedPool === soundPool) {
            isRollSoundLoaded = true
            if (pendingPlay) {
              pendingPlay = false
              playLoadedSoundLocked(loadedPool)
            }
          }
        }
      }

      soundPool = pool
      isRollSoundLoaded = false
      rollSoundId = pool.load(reactContext, R.raw.dice_roll, 1)
      pool
    } catch (_: Exception) {
      null
    }
  }

  private fun playLoadedSoundLocked(pool: SoundPool) {
    if (activeStreamId != 0) {
      try {
        pool.stop(activeStreamId)
      } catch (_: Exception) {
      }
    }
    activeStreamId = pool.play(rollSoundId, 1.0f, 1.0f, 1, 0, 1.0f)
  }

  private fun playDiceTune() {
    synchronized(audioLock) {
      val pool = ensureSoundPoolLocked() ?: return
      if (!isRollSoundLoaded || rollSoundId == 0) {
        pendingPlay = true
        return
      }
      pendingPlay = false
      playLoadedSoundLocked(pool)
    }
  }

  override fun invalidate() {
    stopShakeDetection()
    synchronized(audioLock) {
      pendingPlay = false
      activeStreamId = 0
      isRollSoundLoaded = false
      rollSoundId = 0
      try {
        soundPool?.release()
      } catch (_: Exception) {
      } finally {
        soundPool = null
      }
    }
    super.invalidate()
  }
}

