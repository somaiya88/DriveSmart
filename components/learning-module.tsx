'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { Volume2, Check, AlertCircle, X, Play, Pause } from 'lucide-react'
import { UI_STRINGS, TRAFFIC_SIGNS_BY_TOPIC } from '@/lib/localization'
import { saveLearningProgressRequest } from '@/lib/api'

const TEN_TOPICS = [
  { id: 'road-safety-basics', titleKey: 'road_safety_basics', descKey: 'road_safety_desc', level: 'Basic', videoUrl: '/road_safety.mp4', audioSummary: 'Road safety is about being aware of your surroundings, following traffic rules, and making safe decisions. Always maintain a safe following distance, use signals, and check your mirrors regularly.', audioSummaryBn: 'রাস্তার নিরাপত্তা মানে আপনার চারপাশ সম্পর্কে সচেতন থাকা, ট্রাফিক নিয়ম মেনে চলা এবং নিরাপদ সিদ্ধান্ত নেওয়া। সবসময় নিরাপদ অনুসরণ দূরত্ব বজায় রাখুন, সংকেত ব্যবহার করুন এবং নিয়মিত আপনার আয়না পরীক্ষা করুন।' },
  { id: 'traffic-signals', titleKey: 'traffic_signals', descKey: 'traffic_signals_desc', level: 'Basic', videoUrl: '/traffic-signal.mp4', audioSummary: 'Traffic signals control traffic flow. Red means stop, yellow means prepare to stop, and green means go. Always watch for turning vehicles even at green lights.', audioSummaryBn: 'ট্রাফিক সিগন্যাল ট্রাফিক প্রবাহ নিয়ন্ত্রণ করে। লাল মানে থামুন, হলুদ মানে থামার জন্য প্রস্তুত হন, এবং সবুজ মানে যান। সবুজ লাইট থাকলেও সবসময় মোড় নেওয়া যানবাহনের দিকে লক্ষ্য রাখুন।' },
  { id: 'cockpit-controls', titleKey: 'cockpit_controls', descKey: 'cockpit_controls_desc', level: 'Basic', videoUrl: '/videos/topic-3.mp4', audioSummary: 'The three pedals are brake on the right, accelerator in the middle, and clutch on the left. Use smooth inputs to control your vehicle safely and efficiently.', audioSummaryBn: 'তিনটি পেডাল হল ডানদিকে ব্রেক, মাঝখানে অ্যাক্সিলারেটর এবং বাঁদিকে ক্লাচ। আপনার যানবাহন নিরাপদে এবং দক্ষতার সাথে নিয়ন্ত্রণ করতে মসৃণ ইনপুট ব্যবহার করুন।' },
  { id: 'lane-discipline', titleKey: 'lane_discipline', descKey: 'lane_discipline_desc', level: 'Medium', videoUrl: '/videos/topic-4.mp4', audioSummary: 'Solid white lines mean do not cross. Dashed white lines mean you can change lanes. Keep to your assigned lane and change lanes only when safe.', audioSummaryBn: 'নিরবচ্ছিন্ন সাদা লাইন মানে অতিক্রম করবেন না। ড্যাশ করা সাদা লাইন মানে আপনি লেন পরিবর্তন করতে পারেন। আপনার নির্ধারিত লেনে থাকুন এবং শুধুমাত্র নিরাপদ হলে লেন পরিবর্তন করুন।' },
  { id: 'safe-overtaking', titleKey: 'safe_overtaking', descKey: 'safe_overtaking_desc', level: 'Medium', videoUrl: '/videos/topic-5.mp4', audioSummary: 'Before overtaking, check mirrors, use signals, and ensure the road ahead is clear. Only overtake where markings permit, typically where there is a dashed yellow line.', audioSummaryBn: 'ওভারটেক করার আগে, আয়না পরীক্ষা করুন, সংকেত ব্যবহার করুন এবং সামনের রাস্তা পরিষ্কার আছে তা নিশ্চিত করুন। শুধুমাত্র যেখানে চিহ্ন অনুমতি দেয় সেখানে ওভারটেক করুন, সাধারণত যেখানে একটি ড্যাশ করা হলুদ লাইন থাকে।' },
  { id: 'parking', titleKey: 'parking', descKey: 'parking_desc', level: 'Medium', videoUrl: '/videos/topic-6.mp4', audioSummary: 'For parallel parking, approach at 45 degrees, reverse while turning the wheel, then straighten. Always check mirrors and blind spots during all parking maneuvers.', audioSummaryBn: 'সমান্তরাল পার্কিংয়ের জন্য, ৪৫ ডিগ্রি কোণে কাছে যান, চাকা ঘোরানোর সময় পেছনে যান, তারপর সোজা করুন। পার্কিংয়ের সমস্ত পদক্ষেপের সময় সবসময় আয়না এবং অন্ধ দাগ পরীক্ষা করুন।' },
  { id: 'hill-start', titleKey: 'hill_start', descKey: 'hill_start_desc', level: 'Medium', videoUrl: '/hill_starting.mp4', audioSummary: 'On a hill, use the handbrake or hold the brake pedal, engage the engine, and gradually release the handbrake while accelerating. Smooth transitions prevent stalling and rolling.', audioSummaryBn: 'পাহাড়ে, হ্যান্ডব্রেক ব্যবহার করুন বা ব্রেক পেডাল ধরে রাখুন, ইঞ্জিন সংযুক্ত করুন, এবং ত্বরান্বিত করার সময় ধীরে ধীরে হ্যান্ডব্রেক ছেড়ে দিন। মসৃণ পরিবর্তন ইঞ্জিন বন্ধ হওয়া এবং পিছিয়ে যাওয়া প্রতিরোধ করে।' },
  { id: 'roundabouts', titleKey: 'roundabouts', descKey: 'roundabouts_desc', level: 'Advanced', videoUrl: '/videos/topic-8.mp4', audioSummary: 'At roundabouts, traffic inside has priority. Enter at the correct lane, signal before exiting, and yield to traffic already in the circle.', audioSummaryBn: 'গোলচত্বরে, ভিতরের ট্রাফিকের অগ্রাধিকার থাকে। সঠিক লেনে প্রবেশ করুন, বের হওয়ার আগে সংকেত দিন এবং বৃত্তে ইতিমধ্যে থাকা ট্রাফিককে পথ দিন।' },
  { id: 'zebra-crossings', titleKey: 'zebra_crossings', descKey: 'zebra_crossings_desc', level: 'Advanced', videoUrl: '/videos/topic-9.mp4', audioSummary: 'At zebra crossings, always give way to pedestrians. Slow down, watch for children, and never accelerate through a crossing where pedestrians are present.', audioSummaryBn: 'জেব্রা ক্রসিংয়ে, সবসময় পথচারীদের পথ দিন। গতি কমান, শিশুদের দিকে লক্ষ্য রাখুন এবং পথচারী উপস্থিত থাকা ক্রসিংয়ের মধ্য দিয়ে কখনো ত্বরান্বিত করবেন না।' },
  { id: 'highway-merging', titleKey: 'highway_merging', descKey: 'highway_merging_desc', level: 'Advanced', videoUrl: '/videos/topic-10.mp4', audioSummary: 'On highways, accelerate in the merge lane to match traffic speed, signal early, check blind spots, and merge smoothly. Yield to established traffic when entering.', audioSummaryBn: 'হাইওয়েতে, ট্রাফিকের গতির সাথে মেলাতে মার্জ লেনে ত্বরান্বিত করুন, আগে থেকে সংকেত দিন, অন্ধ দাগ পরীক্ষা করুন এবং মসৃণভাবে মার্জ করুন। প্রবেশ করার সময় প্রতিষ্ঠিত ট্রাফিককে পথ দিন।' }
]

const TOPIC_QUIZZES: Record<string, any[]> = {
  'road-safety-basics': [
    { questionKey: 'q_2_3_second', optionKeys: ['a_min_distance', 'a_speed_limit', 'a_parking_time', 'a_signal_duration'], correct: 0 },
    { questionKey: 'q_headlights', optionKeys: ['a_night_only', 'a_dawn_dusk_night', 'a_always', 'a_never'], correct: 1 },
    { questionKey: 'q_blind_spot', optionKeys: ['a_dark_area', 'a_not_visible', 'a_broken_surface', 'a_traffic_jam'], correct: 1 },
    { questionKey: 'q_rs_seatbelt', optionKeys: ['a_rs_seatbelt_0', 'a_rs_seatbelt_1', 'a_rs_seatbelt_2', 'a_rs_seatbelt_3'], correct: 2 },
    { questionKey: 'q_rs_rain_distance', optionKeys: ['a_rs_rain_distance_0', 'a_rs_rain_distance_1', 'a_rs_rain_distance_2', 'a_rs_rain_distance_3'], correct: 2 },
    { questionKey: 'q_rs_defensive_driving', optionKeys: ['a_rs_defensive_driving_0', 'a_rs_defensive_driving_1', 'a_rs_defensive_driving_2', 'a_rs_defensive_driving_3'], correct: 1 },
    { questionKey: 'q_rs_mobile_phone', optionKeys: ['a_rs_mobile_phone_0', 'a_rs_mobile_phone_1', 'a_rs_mobile_phone_2', 'a_rs_mobile_phone_3'], correct: 1 },
    { questionKey: 'q_rs_fatigue', optionKeys: ['a_rs_fatigue_0', 'a_rs_fatigue_1', 'a_rs_fatigue_2', 'a_rs_fatigue_3'], correct: 2 },
    { questionKey: 'q_rs_residential_limit', optionKeys: ['a_rs_residential_limit_0', 'a_rs_residential_limit_1', 'a_rs_residential_limit_2', 'a_rs_residential_limit_3'], correct: 1 },
    { questionKey: 'q_rs_emergency_vehicle', optionKeys: ['a_rs_emergency_vehicle_0', 'a_rs_emergency_vehicle_1', 'a_rs_emergency_vehicle_2', 'a_rs_emergency_vehicle_3'], correct: 2 },
  ],
  'traffic-signals': [
    { questionKey: 'q_red_light', optionKeys: ['a_slow_down', 'a_stop_complete', 'a_go_careful', 'a_prepare_stop'], correct: 1 },
    { questionKey: 'q_green_arrow', optionKeys: ['a_turn_anytime', 'a_protected_turn', 'a_yield_traffic', 'a_speed_increase'], correct: 1 },
    { questionKey: 'q_yellow_light', optionKeys: ['a_go_faster', 'a_prepare_halt', 'a_stop_immediately', 'a_turn_left'], correct: 1 },
    { questionKey: 'q_ts_flash_red', optionKeys: ['a_ts_flash_red_0', 'a_ts_flash_red_1', 'a_ts_flash_red_2', 'a_ts_flash_red_3'], correct: 1 },
    { questionKey: 'q_ts_flash_yellow', optionKeys: ['a_ts_flash_yellow_0', 'a_ts_flash_yellow_1', 'a_ts_flash_yellow_2', 'a_ts_flash_yellow_3'], correct: 1 },
    { questionKey: 'q_ts_walk_signal', optionKeys: ['a_ts_walk_signal_0', 'a_ts_walk_signal_1', 'a_ts_walk_signal_2', 'a_ts_walk_signal_3'], correct: 1 },
    { questionKey: 'q_ts_signal_malfunction', optionKeys: ['a_ts_signal_malfunction_0', 'a_ts_signal_malfunction_1', 'a_ts_signal_malfunction_2', 'a_ts_signal_malfunction_3'], correct: 1 },
    { questionKey: 'q_ts_red_arrow', optionKeys: ['a_ts_red_arrow_0', 'a_ts_red_arrow_1', 'a_ts_red_arrow_2', 'a_ts_red_arrow_3'], correct: 1 },
    { questionKey: 'q_ts_railway_signal', optionKeys: ['a_ts_railway_signal_0', 'a_ts_railway_signal_1', 'a_ts_railway_signal_2', 'a_ts_railway_signal_3'], correct: 1 },
    { questionKey: 'q_ts_signal_priority_turning', optionKeys: ['a_ts_signal_priority_turning_0', 'a_ts_signal_priority_turning_1', 'a_ts_signal_priority_turning_2', 'a_ts_signal_priority_turning_3'], correct: 1 },
  ],
  'cockpit-controls': [
    { questionKey: 'q_brake_pedal', optionKeys: ['a_left', 'a_middle', 'a_right', 'a_console'], correct: 2 },
    { questionKey: 'q_clutch', optionKeys: ['a_direction', 'a_engage_disengage', 'a_control_speed', 'a_operate_wipers'], correct: 1 },
    { questionKey: 'q_steering', optionKeys: ['a_jerky_fast', 'a_hard_sudden', 'a_smooth_gradual', 'a_continuous'], correct: 2 },
    { questionKey: 'q_cc_accelerator', optionKeys: ['a_cc_accelerator_0', 'a_cc_accelerator_1', 'a_cc_accelerator_2', 'a_cc_accelerator_3'], correct: 2 },
    { questionKey: 'q_cc_gear_shifter', optionKeys: ['a_cc_gear_shifter_0', 'a_cc_gear_shifter_1', 'a_cc_gear_shifter_2', 'a_cc_gear_shifter_3'], correct: 1 },
    { questionKey: 'q_cc_handbrake_purpose', optionKeys: ['a_cc_handbrake_purpose_0', 'a_cc_handbrake_purpose_1', 'a_cc_handbrake_purpose_2', 'a_cc_handbrake_purpose_3'], correct: 1 },
    { questionKey: 'q_cc_mirrors_purpose', optionKeys: ['a_cc_mirrors_purpose_0', 'a_cc_mirrors_purpose_1', 'a_cc_mirrors_purpose_2', 'a_cc_mirrors_purpose_3'], correct: 1 },
    { questionKey: 'q_cc_horn_use', optionKeys: ['a_cc_horn_use_0', 'a_cc_horn_use_1', 'a_cc_horn_use_2', 'a_cc_horn_use_3'], correct: 1 },
    { questionKey: 'q_cc_indicator_use', optionKeys: ['a_cc_indicator_use_0', 'a_cc_indicator_use_1', 'a_cc_indicator_use_2', 'a_cc_indicator_use_3'], correct: 1 },
    { questionKey: 'q_cc_seatbelt_before_start', optionKeys: ['a_cc_seatbelt_before_start_0', 'a_cc_seatbelt_before_start_1', 'a_cc_seatbelt_before_start_2', 'a_cc_seatbelt_before_start_3'], correct: 1 },
  ],
  'lane-discipline': [
    { questionKey: 'q_white_solid', optionKeys: ['a_can_cross', 'a_cannot_cross', 'a_caution', 'a_speed_lim'], correct: 1 },
    { questionKey: 'q_white_dashed', optionKeys: ['a_no_cross', 'a_cross_if_safe', 'a_construction', 'a_oneway'], correct: 1 },
    { questionKey: 'q_lane_change', optionKeys: ['a_whenever', 'a_if_safe_legal', 'a_any_time', 'a_never_change'], correct: 1 },
    { questionKey: 'q_ld_yellow_solid', optionKeys: ['a_ld_yellow_solid_0', 'a_ld_yellow_solid_1', 'a_ld_yellow_solid_2', 'a_ld_yellow_solid_3'], correct: 1 },
    { questionKey: 'q_ld_double_yellow', optionKeys: ['a_ld_double_yellow_0', 'a_ld_double_yellow_1', 'a_ld_double_yellow_2', 'a_ld_double_yellow_3'], correct: 1 },
    { questionKey: 'q_ld_bus_lane', optionKeys: ['a_ld_bus_lane_0', 'a_ld_bus_lane_1', 'a_ld_bus_lane_2', 'a_ld_bus_lane_3'], correct: 1 },
    { questionKey: 'q_ld_hard_shoulder', optionKeys: ['a_ld_hard_shoulder_0', 'a_ld_hard_shoulder_1', 'a_ld_hard_shoulder_2', 'a_ld_hard_shoulder_3'], correct: 1 },
    { questionKey: 'q_ld_merge_etiquette', optionKeys: ['a_ld_merge_etiquette_0', 'a_ld_merge_etiquette_1', 'a_ld_merge_etiquette_2', 'a_ld_merge_etiquette_3'], correct: 1 },
    { questionKey: 'q_ld_curve_lane', optionKeys: ['a_ld_curve_lane_0', 'a_ld_curve_lane_1', 'a_ld_curve_lane_2', 'a_ld_curve_lane_3'], correct: 1 },
    { questionKey: 'q_ld_tailgating', optionKeys: ['a_ld_tailgating_0', 'a_ld_tailgating_1', 'a_ld_tailgating_2', 'a_ld_tailgating_3'], correct: 1 },
  ],
  'safe-overtaking': [
    { questionKey: 'q_overtake_first', optionKeys: ['a_accelerate', 'a_check_mirrors', 'a_signal', 'a_turn_left'], correct: 1 },
    { questionKey: 'q_overtake_when', optionKeys: ['a_always_ok', 'a_dashed_lines', 'a_never_overtake', 'a_night_only'], correct: 1 },
    { questionKey: 'q_overtake_distance', optionKeys: ['a_50_meters', 'a_100_meters', 'a_500_meters', 'a_no_fixed'], correct: 2 },
    { questionKey: 'q_ov_overtake_side', optionKeys: ['a_ov_overtake_side_0', 'a_ov_overtake_side_1', 'a_ov_overtake_side_2', 'a_ov_overtake_side_3'], correct: 0 },
    { questionKey: 'q_ov_overtake_junction', optionKeys: ['a_ov_overtake_junction_0', 'a_ov_overtake_junction_1', 'a_ov_overtake_junction_2', 'a_ov_overtake_junction_3'], correct: 1 },
    { questionKey: 'q_ov_overtake_curve_hill', optionKeys: ['a_ov_overtake_curve_hill_0', 'a_ov_overtake_curve_hill_1', 'a_ov_overtake_curve_hill_2', 'a_ov_overtake_curve_hill_3'], correct: 1 },
    { questionKey: 'q_ov_overtake_return', optionKeys: ['a_ov_overtake_return_0', 'a_ov_overtake_return_1', 'a_ov_overtake_return_2', 'a_ov_overtake_return_3'], correct: 0 },
    { questionKey: 'q_ov_overtake_multiple', optionKeys: ['a_ov_overtake_multiple_0', 'a_ov_overtake_multiple_1', 'a_ov_overtake_multiple_2', 'a_ov_overtake_multiple_3'], correct: 1 },
    { questionKey: 'q_ov_overtake_weather', optionKeys: ['a_ov_overtake_weather_0', 'a_ov_overtake_weather_1', 'a_ov_overtake_weather_2', 'a_ov_overtake_weather_3'], correct: 1 },
    { questionKey: 'q_ov_overtake_cyclist', optionKeys: ['a_ov_overtake_cyclist_0', 'a_ov_overtake_cyclist_1', 'a_ov_overtake_cyclist_2', 'a_ov_overtake_cyclist_3'], correct: 1 },
  ],
  'parking': [
    { questionKey: 'q_parallel_angle', optionKeys: ['a_45_deg', 'a_90_deg', 'a_30_deg', 'a_60_deg'], correct: 0 },
    { questionKey: 'q_parking_check', optionKeys: ['a_engine_off', 'a_mirrors_spots', 'a_radio_on', 'a_windows'], correct: 1 },
    { questionKey: 'q_hydrant_distance', optionKeys: ['a_1_meter', 'a_2_meters', 'a_5_meters', 'a_10_meters'], correct: 2 },
    { questionKey: 'q_pk_reverse_park_benefit', optionKeys: ['a_pk_reverse_park_benefit_0', 'a_pk_reverse_park_benefit_1', 'a_pk_reverse_park_benefit_2', 'a_pk_reverse_park_benefit_3'], correct: 1 },
    { questionKey: 'q_pk_hill_park_downhill', optionKeys: ['a_pk_hill_park_downhill_0', 'a_pk_hill_park_downhill_1', 'a_pk_hill_park_downhill_2', 'a_pk_hill_park_downhill_3'], correct: 1 },
    { questionKey: 'q_pk_hill_park_uphill', optionKeys: ['a_pk_hill_park_uphill_0', 'a_pk_hill_park_uphill_1', 'a_pk_hill_park_uphill_2', 'a_pk_hill_park_uphill_3'], correct: 1 },
    { questionKey: 'q_pk_disabled_parking', optionKeys: ['a_pk_disabled_parking_0', 'a_pk_disabled_parking_1', 'a_pk_disabled_parking_2', 'a_pk_disabled_parking_3'], correct: 1 },
    { questionKey: 'q_pk_double_parking', optionKeys: ['a_pk_double_parking_0', 'a_pk_double_parking_1', 'a_pk_double_parking_2', 'a_pk_double_parking_3'], correct: 1 },
    { questionKey: 'q_pk_intersection_distance', optionKeys: ['a_pk_intersection_distance_0', 'a_pk_intersection_distance_1', 'a_pk_intersection_distance_2', 'a_pk_intersection_distance_3'], correct: 1 },
    { questionKey: 'q_pk_leaving_vehicle', optionKeys: ['a_pk_leaving_vehicle_0', 'a_pk_leaving_vehicle_1', 'a_pk_leaving_vehicle_2', 'a_pk_leaving_vehicle_3'], correct: 1 },
  ],
  'hill-start': [
    { questionKey: 'q_hill_rolling', optionKeys: ['a_steering', 'a_handbrake', 'a_mirrors', 'a_signals'], correct: 1 },
    { questionKey: 'q_handbrake_hill', optionKeys: ['a_never', 'a_before_move', 'a_after_move', 'a_during_turns'], correct: 1 },
    { questionKey: 'q_hill_move', optionKeys: ['a_handbrake_accel', 'a_accel_handbrake', 'a_use_neutral', 'a_reverse_first'], correct: 0 },
    { questionKey: 'q_hs_biting_point', optionKeys: ['a_hs_biting_point_0', 'a_hs_biting_point_1', 'a_hs_biting_point_2', 'a_hs_biting_point_3'], correct: 1 },
    { questionKey: 'q_hs_downhill_gear', optionKeys: ['a_hs_downhill_gear_0', 'a_hs_downhill_gear_1', 'a_hs_downhill_gear_2', 'a_hs_downhill_gear_3'], correct: 1 },
    { questionKey: 'q_hs_hill_hold_assist', optionKeys: ['a_hs_hill_hold_assist_0', 'a_hs_hill_hold_assist_1', 'a_hs_hill_hold_assist_2', 'a_hs_hill_hold_assist_3'], correct: 1 },
    { questionKey: 'q_hs_steep_hill_park', optionKeys: ['a_hs_steep_hill_park_0', 'a_hs_steep_hill_park_1', 'a_hs_steep_hill_park_2', 'a_hs_steep_hill_park_3'], correct: 0 },
    { questionKey: 'q_hs_brake_overheat', optionKeys: ['a_hs_brake_overheat_0', 'a_hs_brake_overheat_1', 'a_hs_brake_overheat_2', 'a_hs_brake_overheat_3'], correct: 1 },
    { questionKey: 'q_hs_uphill_following', optionKeys: ['a_hs_uphill_following_0', 'a_hs_uphill_following_1', 'a_hs_uphill_following_2', 'a_hs_uphill_following_3'], correct: 1 },
    { questionKey: 'q_hs_stall_on_hill', optionKeys: ['a_hs_stall_on_hill_0', 'a_hs_stall_on_hill_1', 'a_hs_stall_on_hill_2', 'a_hs_stall_on_hill_3'], correct: 1 },
  ],
  'roundabouts': [
    { questionKey: 'q_roundabout_priority', optionKeys: ['a_entering', 'a_inside_circle', 'a_largest', 'a_fastest'], correct: 1 },
    { questionKey: 'q_roundabout_signal', optionKeys: ['a_entering_only', 'a_exiting_only', 'a_both_times', 'a_never_signal'], correct: 2 },
    { questionKey: 'q_roundabout_lane', optionKeys: ['a_right_lane', 'a_left_lane', 'a_any_lane', 'a_center_lane'], correct: 1 },
    { questionKey: 'q_rb_entering_speed', optionKeys: ['a_rb_entering_speed_0', 'a_rb_entering_speed_1', 'a_rb_entering_speed_2', 'a_rb_entering_speed_3'], correct: 1 },
    { questionKey: 'q_rb_multilane_entry', optionKeys: ['a_rb_multilane_entry_0', 'a_rb_multilane_entry_1', 'a_rb_multilane_entry_2', 'a_rb_multilane_entry_3'], correct: 1 },
    { questionKey: 'q_rb_large_vehicle_roundabout', optionKeys: ['a_rb_large_vehicle_roundabout_0', 'a_rb_large_vehicle_roundabout_1', 'a_rb_large_vehicle_roundabout_2', 'a_rb_large_vehicle_roundabout_3'], correct: 1 },
    { questionKey: 'q_rb_exit_signal_timing', optionKeys: ['a_rb_exit_signal_timing_0', 'a_rb_exit_signal_timing_1', 'a_rb_exit_signal_timing_2', 'a_rb_exit_signal_timing_3'], correct: 1 },
    { questionKey: 'q_rb_pedestrian_roundabout', optionKeys: ['a_rb_pedestrian_roundabout_0', 'a_rb_pedestrian_roundabout_1', 'a_rb_pedestrian_roundabout_2', 'a_rb_pedestrian_roundabout_3'], correct: 1 },
    { questionKey: 'q_rb_mini_roundabout', optionKeys: ['a_rb_mini_roundabout_0', 'a_rb_mini_roundabout_1', 'a_rb_mini_roundabout_2', 'a_rb_mini_roundabout_3'], correct: 1 },
    { questionKey: 'q_rb_wrong_lane_roundabout', optionKeys: ['a_rb_wrong_lane_roundabout_0', 'a_rb_wrong_lane_roundabout_1', 'a_rb_wrong_lane_roundabout_2', 'a_rb_wrong_lane_roundabout_3'], correct: 1 },
  ],
  'zebra-crossings': [
    { questionKey: 'q_zebra_priority', optionKeys: ['a_drivers', 'a_pedestrians', 'a_motorcyclists', 'a_bicyclists'], correct: 1 },
    { questionKey: 'q_zebra_approach', optionKeys: ['a_speed_up', 'a_maintain', 'a_slow_ready', 'a_honk'], correct: 2 },
    { questionKey: 'q_zebra_park', optionKeys: ['a_yes', 'a_no', 'a_night', 'a_if_empty'], correct: 1 },
    { questionKey: 'q_zc_beacon', optionKeys: ['a_zc_beacon_0', 'a_zc_beacon_1', 'a_zc_beacon_2', 'a_zc_beacon_3'], correct: 1 },
    { questionKey: 'q_zc_overtake_near_crossing', optionKeys: ['a_zc_overtake_near_crossing_0', 'a_zc_overtake_near_crossing_1', 'a_zc_overtake_near_crossing_2', 'a_zc_overtake_near_crossing_3'], correct: 1 },
    { questionKey: 'q_zc_blocking_crossing', optionKeys: ['a_zc_blocking_crossing_0', 'a_zc_blocking_crossing_1', 'a_zc_blocking_crossing_2', 'a_zc_blocking_crossing_3'], correct: 1 },
    { questionKey: 'q_zc_children_crossing', optionKeys: ['a_zc_children_crossing_0', 'a_zc_children_crossing_1', 'a_zc_children_crossing_2', 'a_zc_children_crossing_3'], correct: 1 },
    { questionKey: 'q_zc_empty_crossing', optionKeys: ['a_zc_empty_crossing_0', 'a_zc_empty_crossing_1', 'a_zc_empty_crossing_2', 'a_zc_empty_crossing_3'], correct: 1 },
    { questionKey: 'q_zc_night_crossing', optionKeys: ['a_zc_night_crossing_0', 'a_zc_night_crossing_1', 'a_zc_night_crossing_2', 'a_zc_night_crossing_3'], correct: 0 },
    { questionKey: 'q_zc_school_patrol', optionKeys: ['a_zc_school_patrol_0', 'a_zc_school_patrol_1', 'a_zc_school_patrol_2', 'a_zc_school_patrol_3'], correct: 1 },
  ],
  'highway-merging': [
    { questionKey: 'q_merge_speed', optionKeys: ['a_slower', 'a_same_speed', 'a_faster', 'a_any_speed'], correct: 1 },
    { questionKey: 'q_merge_signal', optionKeys: ['a_just_before', 'a_in_advance', 'a_after', 'a_never_merge'], correct: 1 },
    { questionKey: 'q_merge_blocked', optionKeys: ['a_force', 'a_keep_lane', 'a_match_speed', 'a_go_backward'], correct: 2 },
    { questionKey: 'q_hm_accel_lane_purpose', optionKeys: ['a_hm_accel_lane_purpose_0', 'a_hm_accel_lane_purpose_1', 'a_hm_accel_lane_purpose_2', 'a_hm_accel_lane_purpose_3'], correct: 1 },
    { questionKey: 'q_hm_blind_spot_merge', optionKeys: ['a_hm_blind_spot_merge_0', 'a_hm_blind_spot_merge_1', 'a_hm_blind_spot_merge_2', 'a_hm_blind_spot_merge_3'], correct: 1 },
    { questionKey: 'q_hm_exit_highway', optionKeys: ['a_hm_exit_highway_0', 'a_hm_exit_highway_1', 'a_hm_exit_highway_2', 'a_hm_exit_highway_3'], correct: 1 },
    { questionKey: 'q_hm_merge_heavy_traffic', optionKeys: ['a_hm_merge_heavy_traffic_0', 'a_hm_merge_heavy_traffic_1', 'a_hm_merge_heavy_traffic_2', 'a_hm_merge_heavy_traffic_3'], correct: 1 },
    { questionKey: 'q_hm_highway_signs', optionKeys: ['a_hm_highway_signs_0', 'a_hm_highway_signs_1', 'a_hm_highway_signs_2', 'a_hm_highway_signs_3'], correct: 1 },
    { questionKey: 'q_hm_highway_following_distance', optionKeys: ['a_hm_highway_following_distance_0', 'a_hm_highway_following_distance_1', 'a_hm_highway_following_distance_2', 'a_hm_highway_following_distance_3'], correct: 0 },
    { questionKey: 'q_hm_merge_lane_mistake', optionKeys: ['a_hm_merge_lane_mistake_0', 'a_hm_merge_lane_mistake_1', 'a_hm_merge_lane_mistake_2', 'a_hm_merge_lane_mistake_3'], correct: 1 },
  ],
}

export const LearningModule = () => {
  const { navigateTo, completeVideoTopic, addXP, language } = useApp()
  const [selectedTopicId, setSelectedTopicId] = useState(TEN_TOPICS[0].id)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizState, setQuizState] = useState<'questions' | 'results'>('questions')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [quizScore, setQuizScore] = useState(0)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [audioLanguage, setAudioLanguage] = useState<'en' | 'bn'>('en')
  const [isAudioPaused, setIsAudioPaused] = useState(false)
  const [voicesReady, setVoicesReady] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const keepAliveRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Voice lists load asynchronously in most browsers. Calling getVoices()
  // synchronously (as before) often returns an empty array on the very
  // first call, especially for non-English locales like Bengali, which
  // meant no matching voice was ever found and speech synthesis would
  // error out immediately. We load voices once here and keep them updated
  // via the 'voiceschanged' event so lookups are always reliable.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) {
        voicesRef.current = voices
        setVoicesReady(true)
      }
    }

    loadVoices()
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
    }
  }, [])

  const clearKeepAlive = useCallback(() => {
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current)
      keepAliveRef.current = null
    }
  }, [])

  // Chrome/Edge silently stop (pause) speech synthesis after ~15 seconds
  // on longer utterances unless it's periodically "nudged" with a
  // pause/resume cycle. This keeps continuous playback working reliably
  // for both languages.
  const startKeepAlive = useCallback(() => {
    clearKeepAlive()
    keepAliveRef.current = setInterval(() => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause()
        window.speechSynthesis.resume()
      }
    }, 10000)
  }, [clearKeepAlive])

  useEffect(() => {
    return () => {
      clearKeepAlive()
    }
  }, [clearKeepAlive])

  const strings = UI_STRINGS[language as 'en' | 'bn']
  const selectedTopic = TEN_TOPICS.find((t) => t.id === selectedTopicId)
  const topicQuiz = TOPIC_QUIZZES[selectedTopicId] || []
  const currentQuestion = topicQuiz[currentQuestionIndex]
  const relatedSigns = TRAFFIC_SIGNS_BY_TOPIC[selectedTopicId] || []

  const handleTopicSelect = (topicId: string) => {
    clearKeepAlive()
    window.speechSynthesis.cancel()
    setSelectedTopicId(topicId)
    setShowQuiz(false)
    setQuizState('questions')
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowFeedback(false)
    setQuizScore(0)
    setIsPlayingAudio(false)
  }

  const handlePlayPauseAudio = useCallback(() => {
    if (isPlayingAudio && isAudioPaused) {
      window.speechSynthesis.resume()
      setIsAudioPaused(false)
      startKeepAlive()
    } else if (isPlayingAudio && !isAudioPaused) {
      window.speechSynthesis.pause()
      setIsAudioPaused(true)
      clearKeepAlive()
    } else {
      if (!selectedTopic) return

      clearKeepAlive()
      window.speechSynthesis.cancel()

      const audioText = audioLanguage === 'bn' ? selectedTopic.audioSummaryBn : selectedTopic.audioSummary
      // Re-read the voice list at speak time too, in case it finished
      // loading after mount but the 'voiceschanged' event fired before
      // this callback re-rendered.
      const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices()

      let matchedVoice: SpeechSynthesisVoice | undefined
      let utteranceLang = 'en-US'

      if (audioLanguage === 'bn') {
        // Bengali voices are commonly reported as 'bn-BD', 'bn-IN', or
        // just 'bn'. Match broadly and case-insensitively instead of
        // requiring an exact 'bn-BD' tag, which many devices never expose.
        matchedVoice = voices.find(voice =>
          voice.lang.toLowerCase().startsWith('bn') ||
          voice.name.toLowerCase().includes('bengali') ||
          voice.name.toLowerCase().includes('bangla')
        )
        // Keep utterance.lang in sync with the actual matched voice so we
        // never ask the engine to speak 'bn-BD' through a voice that only
        // declares support for 'bn-IN' (or vice versa) — that mismatch is
        // what causes some engines (notably Chrome) to fire an immediate
        // 'language-unavailable' error and stop right after starting.
        utteranceLang = matchedVoice ? matchedVoice.lang : 'bn-BD'
      } else {
        matchedVoice = voices.find(voice => voice.lang.toLowerCase().startsWith('en'))
        utteranceLang = matchedVoice ? matchedVoice.lang : 'en-US'
      }

      const speak = () => {
        const utterance = new SpeechSynthesisUtterance(audioText)
        utterance.lang = utteranceLang
        if (matchedVoice) {
          utterance.voice = matchedVoice
        }
        utterance.rate = 0.9
        utterance.pitch = 1
        utterance.volume = 1

        utterance.onstart = () => {
          startKeepAlive()
        }

        utterance.onend = () => {
          clearKeepAlive()
          setIsPlayingAudio(false)
          setIsAudioPaused(false)
        }

        utterance.onerror = (event) => {
          clearKeepAlive()
          setIsPlayingAudio(false)
          setIsAudioPaused(false)
          // If Bengali failed because no matching voice/engine was
          // available on this device, surface that clearly instead of
          // silently doing nothing (which just looked like a broken
          // button before).
          if (audioLanguage === 'bn' && !matchedVoice) {
            console.warn('Bangla text-to-speech voice is not installed on this device.', event)
          }
        }

        utteranceRef.current = utterance
        window.speechSynthesis.speak(utterance)
      }

      setIsPlayingAudio(true)
      setIsAudioPaused(false)

      // Chrome has a well-known race condition where calling speak()
      // immediately after cancel() in the same tick can cause the new
      // utterance to fire onstart and then immediately onend/onerror,
      // which looked exactly like "audio starts then immediately
      // pauses". Deferring to the next tick avoids that race.
      setTimeout(speak, 50)
    }
  }, [selectedTopic, isPlayingAudio, isAudioPaused, audioLanguage, startKeepAlive, clearKeepAlive])

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index)
    setShowFeedback(true)
    if (index === currentQuestion.correct) {
      setQuizScore(quizScore + 1)
      addXP(20)
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < topicQuiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowFeedback(false)
    } else {
      setQuizState('results')
      completeVideoTopic(selectedTopicId)
      addXP(100)

      // Save to backend for progress sync across devices (non-blocking).
      // Local progress already works via localStorage above, so a failed
      // save here just gets logged rather than interrupting the user.
      // quizScore/topicQuiz.length are the same numbers shown on the
      // results screen (quizPercentage below).
      saveLearningProgressRequest(selectedTopicId, quizScore, topicQuiz.length).catch((err) =>
        console.error('Failed to save learning progress:', err.message)
      )
    }
  }

  const quizPercentage = topicQuiz.length > 0 ? Math.round((quizScore / topicQuiz.length) * 100) : 0

  return (
    <div className="min-h-screen bg-background grid-bg scanlines flex flex-col">
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 border-r border-border/50 p-4 lg:p-6 overflow-auto">
          <div className="space-y-6">
            {/* Video Player Container - Fixed pointer-events for proper controls interaction */}
            <div className="relative z-10 pointer-events-auto aspect-video bg-card border-2 border-border rounded-lg overflow-hidden glow-cyan">
              <video
                key={selectedTopic?.id}
                className="relative z-10 pointer-events-auto w-full h-full bg-black/80"
                controls
                autoPlay={false}
                crossOrigin="anonymous"
                controlsList="nodownload"
              >
                <source src={selectedTopic?.videoUrl} type="video/mp4" />
                Your browser does not support the video tag. Please upgrade your browser or use an alternative media player.
              </video>
            </div>

            <div className="cyber-card">
              <h2 className="text-xl font-bold text-foreground mb-2">{strings[selectedTopic?.titleKey as keyof typeof strings]}</h2>
              <p className="text-xs text-muted-foreground mb-4">{selectedTopic?.level} Level</p>
              <p className="text-sm text-muted-foreground mb-4">{strings[selectedTopic?.descKey as keyof typeof strings]}</p>
              
              <div className="bg-secondary/10 border border-border rounded-lg p-4 mb-4 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePlayPauseAudio}
                    className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
                  >
                    {!isPlayingAudio ? <Play className="w-4 h-4" /> : isAudioPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  </button>
                  <div className="flex-1">
                    <span className="text-sm font-semibold text-foreground">{strings.audio_summary}</span>
                    <p className="text-xs text-muted-foreground">{isPlayingAudio ? (isAudioPaused ? strings.paused : strings.playing) : strings.play}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-muted/20 rounded p-1">
                    <button
                      onClick={() => setAudioLanguage('en')}
                      className={`px-2 py-1 text-xs font-bold rounded transition ${audioLanguage === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => setAudioLanguage('bn')}
                      className={`px-2 py-1 text-xs font-bold rounded transition ${audioLanguage === 'bn' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      বাং
                    </button>
                  </div>
                </div>
              </div>

              <Button onClick={() => {setShowQuiz(true); setCurrentQuestionIndex(0); setSelectedAnswer(null); setShowFeedback(false); setQuizScore(0); setQuizState('questions')}} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                {strings.take_quiz}
              </Button>
            </div>

            <div className="cyber-card">
              <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider">{strings.available_topics}</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {TEN_TOPICS.map((topic, index) => (
                  <button key={topic.id} onClick={() => handleTopicSelect(topic.id)} className={`w-full text-left p-3 rounded-lg transition-all ${selectedTopicId === topic.id ? 'bg-primary/20 border border-primary' : 'bg-muted/10 border border-border hover:border-primary/50'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground text-sm">{strings[topic.titleKey as keyof typeof strings]}</p>
                        <p className="text-xs text-muted-foreground">{topic.level}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-bold ${selectedTopicId === topic.id ? 'bg-primary text-primary-foreground' : 'bg-muted/20'}`}>{index + 1}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 border-l border-border/50 p-4 lg:p-6 overflow-auto relative">
          {!showQuiz ? (
            <div className="space-y-6">
              <div className="cyber-card">
                <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  {strings.traffic_signs_ref}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {relatedSigns.map((sign) => {
                    const nameStr = strings[sign.nameKey as keyof typeof strings] || 'Sign'
                    const descStr = strings[sign.descKey as keyof typeof strings] || 'Description'
                    return (
                      <div key={sign.id} className="bg-secondary/10 border border-border rounded-lg p-4 text-center">
                        <div className="text-3xl mb-2">{sign.emoji}</div>
                        <p className="font-semibold text-sm text-foreground mb-1">{nameStr}</p>
                        <p className="text-xs text-muted-foreground">{descStr}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="cyber-card">
                <h3 className="text-sm font-bold text-foreground mb-3 uppercase">{strings.learning_tips}</h3>
                <ul className="text-xs text-muted-foreground space-y-2">
                  <li>• {strings.tip1}</li>
                  <li>• {strings.tip2}</li>
                  <li>• {strings.tip3}</li>
                  <li>• {strings.tip4}</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-card border-2 border-primary rounded-lg w-full max-w-md max-h-96 overflow-auto">
                {quizState === 'questions' ? (
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        {strings.question_of} {currentQuestionIndex + 1} {strings.of} {topicQuiz.length}
                      </p>
                      <button onClick={() => setShowQuiz(false)} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="cyber-progress">
                      <div className="cyber-progress-fill" style={{ width: `${((currentQuestionIndex + 1) / topicQuiz.length) * 100}%` }}></div>
                    </div>
                    <h3 className="text-lg font-bold text-foreground">{strings[currentQuestion?.questionKey as keyof typeof strings]}</h3>
                    <div className="space-y-2">
                      {currentQuestion?.optionKeys.map((optionKey: string, index: number) => (
                        <button key={index} onClick={() => handleAnswerSelect(index)} disabled={showFeedback} className={`w-full p-3 rounded-lg border-2 transition-all text-left text-sm font-semibold ${
                          selectedAnswer === index ? (index === currentQuestion.correct ? 'bg-primary/20 border-primary text-primary' : 'bg-accent/20 border-accent text-accent') : showFeedback && index === currentQuestion.correct ? 'bg-primary/20 border-primary text-primary' : 'bg-muted/10 border-border hover:border-primary/50 text-foreground'
                        }`}>
                          {strings[optionKey as keyof typeof strings]}
                        </button>
                      ))}
                    </div>
                    {showFeedback && (
                      <div className={`p-3 rounded-lg text-sm ${selectedAnswer === currentQuestion.correct ? 'bg-primary/10 border border-primary text-primary' : 'bg-accent/10 border border-accent text-accent'}`}>
                        <p className="font-bold mb-1">{selectedAnswer === currentQuestion.correct ? '✓ ' + strings.correct : '✗ ' + strings.incorrect}</p>
                        <p className="text-xs">{selectedAnswer === currentQuestion.correct ? strings.excellent : `${strings.correct_answer} ${strings[currentQuestion?.optionKeys[currentQuestion.correct] as keyof typeof strings]}`}</p>
                      </div>
                    )}
                    <Button onClick={handleNextQuestion} disabled={!showFeedback} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      {currentQuestionIndex < topicQuiz.length - 1 ? strings.next_question : strings.complete_quiz}
                    </Button>
                  </div>
                ) : (
                  <div className="p-6 space-y-4 text-center">
                    <p className="text-xs text-muted-foreground uppercase">{strings.quiz_complete}</p>
                    <h3 className="text-3xl font-bold text-primary">{quizPercentage}%</h3>
                    <p className="text-foreground font-semibold">{quizScore} {strings.of} {topicQuiz.length} {strings.correct}</p>
                    <div className={`p-3 rounded-lg ${quizPercentage >= 67 ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'}`}>
                      {quizPercentage >= 67 ? (
                        <>
                          <p className="font-bold">{strings.great_job}</p>
                          <p className="text-xs">{strings.passed_quiz}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-bold">{strings.good_try}</p>
                          <p className="text-xs">{strings.review_quiz}</p>
                        </>
                      )}
                    </div>
                    <Button onClick={() => setShowQuiz(false)} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      {strings.done}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
