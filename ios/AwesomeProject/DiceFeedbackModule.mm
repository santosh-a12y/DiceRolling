#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <CoreMotion/CoreMotion.h>
#import <AVFoundation/AVFoundation.h>
#import <UIKit/UIKit.h>
#include <cmath>

@interface DiceFeedbackModule : RCTEventEmitter <RCTBridgeModule>
@end

@implementation DiceFeedbackModule {
  CMMotionManager *_motionManager;
  AVAudioPlayer *_rollPlayer;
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

#pragma mark - Dice Tune Playback

- (AVAudioPlayer *)ensureRollPlayer {
  if (_rollPlayer != nil) {
    return _rollPlayer;
  }
  NSURL *soundURL = [[NSBundle mainBundle] URLForResource:@"dice_roll" withExtension:@"mp3"];
  if (!soundURL) {
    return nil;
  }
  NSError *error = nil;
  AVAudioPlayer *player = [[AVAudioPlayer alloc] initWithContentsOfURL:soundURL error:&error];
  if (!player || error != nil) {
    return nil;
  }
  player.volume = 1.0;
  [player prepareToPlay];
  _rollPlayer = player;
  return _rollPlayer;
}

- (void)playDiceTune {
  dispatch_async(dispatch_get_main_queue(), ^{
    AVAudioSession *session = [AVAudioSession sharedInstance];
    [session setCategory:AVAudioSessionCategoryAmbient error:nil];
    [session setActive:YES error:nil];

    AVAudioPlayer *player = [self ensureRollPlayer];
    if (!player) {
      return;
    }
    if (player.isPlaying) {
      [player stop];
    }
    player.currentTime = 0;
    [player play];
  });
}

RCT_EXPORT_METHOD(playRollSound) {
  [self playDiceTune];
}

RCT_EXPORT_METHOD(playSettleSound) {
  [self playDiceTune];
}

RCT_EXPORT_METHOD(stopRollSound) {
  dispatch_async(dispatch_get_main_queue(), ^{
    if (self->_rollPlayer.isPlaying) {
      [self->_rollPlayer stop];
      self->_rollPlayer.currentTime = 0;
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

