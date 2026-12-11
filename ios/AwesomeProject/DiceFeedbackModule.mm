#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <CoreMotion/CoreMotion.h>
#import <AVFoundation/AVFoundation.h>
#import <UIKit/UIKit.h>
#include <cmath>
#include <vector>

@interface DiceFeedbackModule : RCTEventEmitter <RCTBridgeModule>
@end

@implementation DiceFeedbackModule {
  CMMotionManager *_motionManager;
  AVAudioPlayer *_rollPlayer;
  AVAudioPlayer *_settlePlayer;
  BOOL _hasListeners;
  NSTimeInterval _lastShakeTime;
}

RCT_EXPORT_MODULE(DiceFeedbackModule);

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

- (NSArray<NSString *> *)supportedEvents {
  return @[@"onDiceShake"];
}

- (void)startObserving {
  _hasListeners = YES;
}

- (void)stopObserving {
  _hasListeners = NO;
}

- (void)invalidate {
  [self stopShakeDetection];
  [self stopRollSound];
  [super invalidate];
}

#pragma mark - Shake Detection (CoreMotion)

RCT_EXPORT_METHOD(startShakeDetection) {
  if (_motionManager == nil) {
    _motionManager = [[CMMotionManager alloc] init];
  }
  if (!_motionManager.isAccelerometerAvailable || _motionManager.isAccelerometerActive) {
    return;
  }

  _motionManager.accelerometerUpdateInterval = 1.0 / 30.0;
  __weak __typeof__(self) weakSelf = self;
  [_motionManager startAccelerometerUpdatesToQueue:[NSOperationQueue mainQueue]
                                       withHandler:^(CMAccelerometerData *data, NSError *error) {
    __strong __typeof__(weakSelf) strongSelf = weakSelf;
    if (!strongSelf || error || !data || !strongSelf->_hasListeners) {
      return;
    }

    double x = data.acceleration.x;
    double y = data.acceleration.y;
    double z = data.acceleration.z;
    double magnitude = std::sqrt(x * x + y * y + z * z);

    // ~2.1g threshold with 900ms cooldown
    NSTimeInterval now = [[NSDate date] timeIntervalSince1970];
    if (magnitude > 2.15 && (now - strongSelf->_lastShakeTime) > 0.9) {
      strongSelf->_lastShakeTime = now;
      [strongSelf sendEventWithName:@"onDiceShake" body:@{}];
    }
  }];
}

RCT_EXPORT_METHOD(stopShakeDetection) {
  if (_motionManager.isAccelerometerActive) {
    [_motionManager stopAccelerometerUpdates];
  }
}

#pragma mark - Synthesized Dice Sound

- (NSData *)buildNaturalDiceWavWithOffsets:(const std::vector<double> &)offsetsSec durationSec:(double)durationSec {
  const int sampleRate = 22050;
  const int totalSamples = (int)(sampleRate * durationSec);
  std::vector<int16_t> pcm(totalSamples, 0);

  uint32_t rng = 0x9E3779B9u;
  auto nextNoise = [&rng]() -> double {
    rng = rng * 1664525u + 1013904223u;
    return ((double)(rng >> 16) / 32767.5) - 1.0;
  };

  for (size_t c = 0; c < offsetsSec.size(); c++) {
    int startSample = (int)(offsetsSec[c] * sampleRate);
    int burstLen = (int)(sampleRate * 0.045);
    double baseFreq = 260.0 + (c % 4) * 55.0;
    double gain = 1.0 - (double)c * 0.04;

    for (int i = 0; i < burstLen && (startSample + i) < totalSamples; i++) {
      double t = (double)i / (double)sampleRate;
      double env = std::exp(-t * 85.0) * (1.0 - std::exp(-t * 900.0));
      double woodBody = std::sin(2.0 * M_PI * baseFreq * t) * 0.55 +
                        std::sin(2.0 * M_PI * (baseFreq * 1.48) * t) * 0.25;
      double crispNoise = nextNoise() * std::exp(-t * 180.0) * 0.25;
      double sample = (woodBody + crispNoise) * env * gain * 9500.0;
      int32_t mixed = (int32_t)pcm[startSample + i] + (int32_t)sample;
      pcm[startSample + i] = (int16_t)std::max<int32_t>(-32767, std::min<int32_t>(32767, mixed));
    }
  }

  uint32_t dataSize = (uint32_t)(totalSamples * sizeof(int16_t));
  uint32_t chunkSize = 36 + dataSize;
  NSMutableData *wav = [NSMutableData dataWithCapacity:44 + dataSize];

  const char riff[4] = {'R', 'I', 'F', 'F'};
  const char wave[4] = {'W', 'A', 'V', 'E'};
  const char fmt[4] = {'f', 'm', 't', ' '};
  const char dataHdr[4] = {'d', 'a', 't', 'a'};
  uint32_t subchunk1Size = 16;
  uint16_t audioFormat = 1;
  uint16_t numChannels = 1;
  uint32_t sr = sampleRate;
  uint32_t byteRate = sampleRate * sizeof(int16_t);
  uint16_t blockAlign = sizeof(int16_t);
  uint16_t bitsPerSample = 16;

  [wav appendBytes:riff length:4];
  [wav appendBytes:&chunkSize length:4];
  [wav appendBytes:wave length:4];
  [wav appendBytes:fmt length:4];
  [wav appendBytes:&subchunk1Size length:4];
  [wav appendBytes:&audioFormat length:2];
  [wav appendBytes:&numChannels length:2];
  [wav appendBytes:&sr length:4];
  [wav appendBytes:&byteRate length:4];
  [wav appendBytes:&blockAlign length:2];
  [wav appendBytes:&bitsPerSample length:2];
  [wav appendBytes:dataHdr length:4];
  [wav appendBytes:&dataSize length:4];
  [wav appendBytes:pcm.data() length:dataSize];

  return wav;
}

RCT_EXPORT_METHOD(playRollSound) {
  dispatch_async(dispatch_get_main_queue(), ^{
    AVAudioSession *session = [AVAudioSession sharedInstance];
    [session setCategory:AVAudioSessionCategoryAmbient error:nil];
    [session setActive:YES error:nil];

    if (!self->_rollPlayer) {
      // Decelerating wooden dice clacks synced with ~2.6s roll curve
      std::vector<double> offsets = {0.02, 0.16, 0.34, 0.56, 0.84, 1.18, 1.62, 2.15};
      NSData *wav = [self buildNaturalDiceWavWithOffsets:offsets durationSec:2.35];
      self->_rollPlayer = [[AVAudioPlayer alloc] initWithData:wav error:nil];
      self->_rollPlayer.volume = 0.85;
      [self->_rollPlayer prepareToPlay];
    }
    self->_rollPlayer.currentTime = 0;
    [self->_rollPlayer play];
  });
}

RCT_EXPORT_METHOD(playSettleSound) {
  dispatch_async(dispatch_get_main_queue(), ^{
    if (self->_rollPlayer.isPlaying) {
      [self->_rollPlayer stop];
    }
    if (!self->_settlePlayer) {
      std::vector<double> offsets = {0.0};
      NSData *wav = [self buildNaturalDiceWavWithOffsets:offsets durationSec:0.09];
      self->_settlePlayer = [[AVAudioPlayer alloc] initWithData:wav error:nil];
      self->_settlePlayer.volume = 0.9;
      [self->_settlePlayer prepareToPlay];
    }
    self->_settlePlayer.currentTime = 0;
    [self->_settlePlayer play];
  });
}

RCT_EXPORT_METHOD(stopRollSound) {
  dispatch_async(dispatch_get_main_queue(), ^{
    if (self->_rollPlayer.isPlaying) {
      [self->_rollPlayer stop];
    }
  });
}

#pragma mark - Haptics

RCT_EXPORT_METHOD(triggerImpact:(NSString *)style) {
  dispatch_async(dispatch_get_main_queue(), ^{
    UIImpactFeedbackStyle feedbackStyle = UIImpactFeedbackStyleMedium;
    if ([style isEqualToString:@"light"]) {
      feedbackStyle = UIImpactFeedbackStyleLight;
    } else if ([style isEqualToString:@"heavy"]) {
      feedbackStyle = UIImpactFeedbackStyleHeavy;
    }
    UIImpactFeedbackGenerator *generator = [[UIImpactFeedbackGenerator alloc] initWithStyle:feedbackStyle];
    [generator prepare];
    [generator impactOccurred];
  });
}

RCT_EXPORT_METHOD(getAppVersion:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
  NSString *version = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"CFBundleShortVersionString"];
  resolve(version ?: @"0.0.1");
}

@end

