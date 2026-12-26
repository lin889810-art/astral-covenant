// ============================================================================
// 《星海契约 · ASTRAL COVENANT》W-01 苍蓝星海数据库（150图鉴 + No.9001 远神 + No.9002 伊蕾娜）
// 含互动海图坐标 (mapX, mapY)、航线连线 links 与第九世代 6 种经验曲线
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  Astral.CUSTOM_SPRITES = {
    1: {
      normal: 'art/sprites/laffey_d_idle.gif',
      shiny: 'art/sprites/laffey_d_idle_shiny.gif',
      sheet: 'art/sprites/laffey_d_sheet.png',
      shinySheet: 'art/sprites/laffey_d_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 88
    },
    2: {
      normal: 'art/sprites/laffey_mk2_idle.gif',
      shiny: 'art/sprites/laffey_mk2_idle_shiny.gif',
      sheet: 'art/sprites/laffey_mk2_sheet.png',
      shinySheet: 'art/sprites/laffey_mk2_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    3: {
      normal: 'art/sprites/laffey_ii_idle.gif',
      shiny: 'art/sprites/laffey_ii_idle_shiny.gif',
      sheet: 'art/sprites/laffey_ii_sheet.png',
      shinySheet: 'art/sprites/laffey_ii_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    4: {
      normal: 'art/sprites/javelin_idle.gif',
      shiny: 'art/sprites/javelin_idle_shiny.gif',
      sheet: 'art/sprites/javelin_sheet.png',
      shinySheet: 'art/sprites/javelin_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    5: {
      normal: 'art/sprites/javelin_mk2_idle.gif',
      shiny: 'art/sprites/javelin_mk2_idle_shiny.gif',
      sheet: 'art/sprites/javelin_mk2_sheet.png',
      shinySheet: 'art/sprites/javelin_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    6: {
      normal: 'art/sprites/javelin_oath_idle.gif',
      shiny: 'art/sprites/javelin_oath_idle_shiny.gif',
      sheet: 'art/sprites/javelin_oath_sheet.png',
      shinySheet: 'art/sprites/javelin_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 48,
      idleSeq: [
        0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,
        16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,
        32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47
      ],
      idleFps: 6.0, stageSize: 98
    },
    7: {
      normal: 'art/sprites/ayanami_idle.gif',
      shiny: 'art/sprites/ayanami_idle_shiny.gif',
      sheet: 'art/sprites/ayanami_sheet.png',
      shinySheet: 'art/sprites/ayanami_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    8: {
      normal: 'art/sprites/ayanami_mk2_idle.gif',
      shiny: 'art/sprites/ayanami_mk2_idle_shiny.gif',
      sheet: 'art/sprites/ayanami_mk2_sheet.png',
      shinySheet: 'art/sprites/ayanami_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    9: {
      normal: 'art/sprites/ayanami_oath_idle.gif',
      shiny: 'art/sprites/ayanami_oath_idle_shiny.gif',
      sheet: 'art/sprites/ayanami_oath_sheet.png',
      shinySheet: 'art/sprites/ayanami_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    10: {
      normal: 'art/sprites/z23_idle.gif',
      shiny: 'art/sprites/z23_idle_shiny.gif',
      sheet: 'art/sprites/z23_sheet.png',
      shinySheet: 'art/sprites/z23_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    11: {
      normal: 'art/sprites/z23_mk2_idle.gif',
      shiny: 'art/sprites/z23_mk2_idle_shiny.gif',
      sheet: 'art/sprites/z23_mk2_sheet.png',
      shinySheet: 'art/sprites/z23_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    12: {
      normal: 'art/sprites/z23_oath_idle.gif',
      shiny: 'art/sprites/z23_oath_idle_shiny.gif',
      sheet: 'art/sprites/z23_oath_sheet.png',
      shinySheet: 'art/sprites/z23_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    13: {
      normal: 'art/sprites/cygnet_idle.gif',
      shiny: 'art/sprites/cygnet_idle_shiny.gif',
      sheet: 'art/sprites/cygnet_sheet.png',
      shinySheet: 'art/sprites/cygnet_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    14: {
      normal: 'art/sprites/cygnet_mk2_idle.gif',
      shiny: 'art/sprites/cygnet_mk2_idle_shiny.gif',
      sheet: 'art/sprites/cygnet_mk2_sheet.png',
      shinySheet: 'art/sprites/cygnet_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    15: {
      normal: 'art/sprites/cygnet_beach_idle.gif',
      shiny: 'art/sprites/cygnet_beach_idle_shiny.gif',
      sheet: 'art/sprites/cygnet_beach_sheet.png',
      shinySheet: 'art/sprites/cygnet_beach_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    16: {
      normal: 'art/sprites/nevada_idle.gif',
      shiny: 'art/sprites/nevada_idle_shiny.gif',
      sheet: 'art/sprites/nevada_sheet.png',
      shinySheet: 'art/sprites/nevada_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    17: {
      normal: 'art/sprites/nevada_mk2_idle.gif',
      shiny: 'art/sprites/nevada_mk2_idle_shiny.gif',
      sheet: 'art/sprites/nevada_mk2_sheet.png',
      shinySheet: 'art/sprites/nevada_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    18: {
      normal: 'art/sprites/nevada_gala_idle.gif',
      shiny: 'art/sprites/nevada_gala_idle_shiny.gif',
      sheet: 'art/sprites/nevada_gala_sheet.png',
      shinySheet: 'art/sprites/nevada_gala_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    19: {
      normal: 'art/sprites/cassin_idle.gif',
      shiny: 'art/sprites/cassin_idle_shiny.gif',
      sheet: 'art/sprites/cassin_sheet.png',
      shinySheet: 'art/sprites/cassin_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    20: {
      normal: 'art/sprites/cassin_mk2_idle.gif',
      shiny: 'art/sprites/cassin_mk2_idle_shiny.gif',
      sheet: 'art/sprites/cassin_mk2_sheet.png',
      shinySheet: 'art/sprites/cassin_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    21: {
      normal: 'art/sprites/downes_idle.gif',
      shiny: 'art/sprites/downes_idle_shiny.gif',
      sheet: 'art/sprites/downes_sheet.png',
      shinySheet: 'art/sprites/downes_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    22: {
      normal: 'art/sprites/downes_mk2_idle.gif',
      shiny: 'art/sprites/downes_mk2_idle_shiny.gif',
      sheet: 'art/sprites/downes_mk2_sheet.png',
      shinySheet: 'art/sprites/downes_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    23: {
      normal: 'art/sprites/ranger_idle.gif',
      shiny: 'art/sprites/ranger_idle_shiny.gif',
      sheet: 'art/sprites/ranger_sheet.png',
      shinySheet: 'art/sprites/ranger_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    24: {
      normal: 'art/sprites/ranger_mk2_idle.gif',
      shiny: 'art/sprites/ranger_mk2_idle_shiny.gif',
      sheet: 'art/sprites/ranger_mk2_sheet.png',
      shinySheet: 'art/sprites/ranger_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    25: {
      normal: 'art/sprites/leander_idle.gif',
      shiny: 'art/sprites/leander_idle_shiny.gif',
      sheet: 'art/sprites/leander_sheet.png',
      shinySheet: 'art/sprites/leander_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    26: {
      normal: 'art/sprites/leander_mk2_idle.gif',
      shiny: 'art/sprites/leander_mk2_idle_shiny.gif',
      sheet: 'art/sprites/leander_mk2_sheet.png',
      shinySheet: 'art/sprites/leander_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    27: {
      normal: 'art/sprites/foxhound_idle.gif',
      shiny: 'art/sprites/foxhound_idle_shiny.gif',
      sheet: 'art/sprites/foxhound_sheet.png',
      shinySheet: 'art/sprites/foxhound_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    28: {
      normal: 'art/sprites/foxhound_mk2_idle.gif',
      shiny: 'art/sprites/foxhound_mk2_idle_shiny.gif',
      sheet: 'art/sprites/foxhound_mk2_sheet.png',
      shinySheet: 'art/sprites/foxhound_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    29: {
      normal: 'art/sprites/shiranui_idle.gif',
      shiny: 'art/sprites/shiranui_idle_shiny.gif',
      sheet: 'art/sprites/shiranui_sheet.png',
      shinySheet: 'art/sprites/shiranui_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 93
    },
    30: {
      normal: 'art/sprites/shiranui_mk2_idle.gif',
      shiny: 'art/sprites/shiranui_mk2_idle_shiny.gif',
      sheet: 'art/sprites/shiranui_mk2_sheet.png',
      shinySheet: 'art/sprites/shiranui_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    31: {
      normal: 'art/sprites/karlsruhe_idle.gif',
      shiny: 'art/sprites/karlsruhe_idle_shiny.gif',
      sheet: 'art/sprites/karlsruhe_sheet.png',
      shinySheet: 'art/sprites/karlsruhe_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    32: {
      normal: 'art/sprites/karlsruhe_mk2_idle.gif',
      shiny: 'art/sprites/karlsruhe_mk2_idle_shiny.gif',
      sheet: 'art/sprites/karlsruhe_mk2_sheet.png',
      shinySheet: 'art/sprites/karlsruhe_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    33: {
      normal: 'art/sprites/portland_idle.gif',
      shiny: 'art/sprites/portland_idle_shiny.gif',
      sheet: 'art/sprites/portland_sheet.png',
      shinySheet: 'art/sprites/portland_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    34: {
      normal: 'art/sprites/portland_mk2_idle.gif',
      shiny: 'art/sprites/portland_mk2_idle_shiny.gif',
      sheet: 'art/sprites/portland_mk2_sheet.png',
      shinySheet: 'art/sprites/portland_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    35: {
      normal: 'art/sprites/portland_school_idle.gif',
      shiny: 'art/sprites/portland_school_idle_shiny.gif',
      sheet: 'art/sprites/portland_school_sheet.png',
      shinySheet: 'art/sprites/portland_school_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    36: {
      normal: 'art/sprites/longisland_idle.gif',
      shiny: 'art/sprites/longisland_idle_shiny.gif',
      sheet: 'art/sprites/longisland_sheet.png',
      shinySheet: 'art/sprites/longisland_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    37: {
      normal: 'art/sprites/longisland_mk2_idle.gif',
      shiny: 'art/sprites/longisland_mk2_idle_shiny.gif',
      sheet: 'art/sprites/longisland_mk2_sheet.png',
      shinySheet: 'art/sprites/longisland_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    38: {
      normal: 'art/sprites/longisland_gamer_idle.gif',
      shiny: 'art/sprites/longisland_gamer_idle_shiny.gif',
      sheet: 'art/sprites/longisland_gamer_sheet.png',
      shinySheet: 'art/sprites/longisland_gamer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    39: {
      normal: 'art/sprites/hammann_idle.gif',
      shiny: 'art/sprites/hammann_idle_shiny.gif',
      sheet: 'art/sprites/hammann_sheet.png',
      shinySheet: 'art/sprites/hammann_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    40: {
      normal: 'art/sprites/hammann_mk2_idle.gif',
      shiny: 'art/sprites/hammann_mk2_idle_shiny.gif',
      sheet: 'art/sprites/hammann_mk2_sheet.png',
      shinySheet: 'art/sprites/hammann_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    41: {
      normal: 'art/sprites/hammann_summer_idle.gif',
      shiny: 'art/sprites/hammann_summer_idle_shiny.gif',
      sheet: 'art/sprites/hammann_summer_sheet.png',
      shinySheet: 'art/sprites/hammann_summer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    42: {
      normal: 'art/sprites/honolulu_idle.gif',
      shiny: 'art/sprites/honolulu_idle_shiny.gif',
      sheet: 'art/sprites/honolulu_sheet.png',
      shinySheet: 'art/sprites/honolulu_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    43: {
      normal: 'art/sprites/honolulu_summer_idle.gif',
      shiny: 'art/sprites/honolulu_summer_idle_shiny.gif',
      sheet: 'art/sprites/honolulu_summer_sheet.png',
      shinySheet: 'art/sprites/honolulu_summer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    44: {
      normal: 'art/sprites/honolulu_festival_idle.gif',
      shiny: 'art/sprites/honolulu_festival_idle_shiny.gif',
      sheet: 'art/sprites/honolulu_festival_sheet.png',
      shinySheet: 'art/sprites/honolulu_festival_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    45: {
      normal: 'art/sprites/ajax_idle.gif',
      shiny: 'art/sprites/ajax_idle_shiny.gif',
      sheet: 'art/sprites/ajax_sheet.png',
      shinySheet: 'art/sprites/ajax_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    46: {
      normal: 'art/sprites/ajax_mk2_idle.gif',
      shiny: 'art/sprites/ajax_mk2_idle_shiny.gif',
      sheet: 'art/sprites/ajax_mk2_sheet.png',
      shinySheet: 'art/sprites/ajax_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    47: {
      normal: 'art/sprites/ajax_party_idle.gif',
      shiny: 'art/sprites/ajax_party_idle_shiny.gif',
      sheet: 'art/sprites/ajax_party_sheet.png',
      shinySheet: 'art/sprites/ajax_party_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    48: {
      normal: 'art/sprites/fortune_idle.gif',
      shiny: 'art/sprites/fortune_idle_shiny.gif',
      sheet: 'art/sprites/fortune_sheet.png',
      shinySheet: 'art/sprites/fortune_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    49: {
      normal: 'art/sprites/fortune_mk2_idle.gif',
      shiny: 'art/sprites/fortune_mk2_idle_shiny.gif',
      sheet: 'art/sprites/fortune_mk2_sheet.png',
      shinySheet: 'art/sprites/fortune_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    50: {
      normal: 'art/sprites/fortune_sky_idle.gif',
      shiny: 'art/sprites/fortune_sky_idle_shiny.gif',
      sheet: 'art/sprites/fortune_sky_sheet.png',
      shinySheet: 'art/sprites/fortune_sky_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    51: {
      normal: 'art/sprites/yamashiro_idle.gif',
      shiny: 'art/sprites/yamashiro_idle_shiny.gif',
      sheet: 'art/sprites/yamashiro_sheet.png',
      shinySheet: 'art/sprites/yamashiro_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    52: {
      normal: 'art/sprites/yamashiro_mk2_idle.gif',
      shiny: 'art/sprites/yamashiro_mk2_idle_shiny.gif',
      sheet: 'art/sprites/yamashiro_mk2_sheet.png',
      shinySheet: 'art/sprites/yamashiro_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    53: {
      normal: 'art/sprites/yamashiro_oath_idle.gif',
      shiny: 'art/sprites/yamashiro_oath_idle_shiny.gif',
      sheet: 'art/sprites/yamashiro_oath_sheet.png',
      shinySheet: 'art/sprites/yamashiro_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    54: {
      normal: 'art/sprites/fusou_idle.gif',
      shiny: 'art/sprites/fusou_idle_shiny.gif',
      sheet: 'art/sprites/fusou_sheet.png',
      shinySheet: 'art/sprites/fusou_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    55: {
      normal: 'art/sprites/fusou_mk2_idle.gif',
      shiny: 'art/sprites/fusou_mk2_idle_shiny.gif',
      sheet: 'art/sprites/fusou_mk2_sheet.png',
      shinySheet: 'art/sprites/fusou_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    56: {
      normal: 'art/sprites/fusou_spring_idle.gif',
      shiny: 'art/sprites/fusou_spring_idle_shiny.gif',
      sheet: 'art/sprites/fusou_spring_sheet.png',
      shinySheet: 'art/sprites/fusou_spring_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    57: {
      normal: 'art/sprites/shouhou_idle.gif',
      shiny: 'art/sprites/shouhou_idle_shiny.gif',
      sheet: 'art/sprites/shouhou_sheet.png',
      shinySheet: 'art/sprites/shouhou_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    58: {
      normal: 'art/sprites/shouhou_mk2_idle.gif',
      shiny: 'art/sprites/shouhou_mk2_idle_shiny.gif',
      sheet: 'art/sprites/shouhou_mk2_sheet.png',
      shinySheet: 'art/sprites/shouhou_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    59: {
      normal: 'art/sprites/shouhou_witch_idle.gif',
      shiny: 'art/sprites/shouhou_witch_idle_shiny.gif',
      sheet: 'art/sprites/shouhou_witch_sheet.png',
      shinySheet: 'art/sprites/shouhou_witch_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    60: {
      normal: 'art/sprites/leipzig_idle.gif',
      shiny: 'art/sprites/leipzig_idle_shiny.gif',
      sheet: 'art/sprites/leipzig_sheet.png',
      shinySheet: 'art/sprites/leipzig_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    61: {
      normal: 'art/sprites/leipzig_mk2_idle.gif',
      shiny: 'art/sprites/leipzig_mk2_idle_shiny.gif',
      sheet: 'art/sprites/leipzig_mk2_sheet.png',
      shinySheet: 'art/sprites/leipzig_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    62: {
      normal: 'art/sprites/trento_idle.gif',
      shiny: 'art/sprites/trento_idle_shiny.gif',
      sheet: 'art/sprites/trento_sheet.png',
      shinySheet: 'art/sprites/trento_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    63: {
      normal: 'art/sprites/trento_summer_idle.gif',
      shiny: 'art/sprites/trento_summer_idle_shiny.gif',
      sheet: 'art/sprites/trento_summer_sheet.png',
      shinySheet: 'art/sprites/trento_summer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    64: {
      normal: 'art/sprites/forbin_idle.gif',
      shiny: 'art/sprites/forbin_idle_shiny.gif',
      sheet: 'art/sprites/forbin_sheet.png',
      shinySheet: 'art/sprites/forbin_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    65: {
      normal: 'art/sprites/forbin_oath_idle.gif',
      shiny: 'art/sprites/forbin_oath_idle_shiny.gif',
      sheet: 'art/sprites/forbin_oath_sheet.png',
      shinySheet: 'art/sprites/forbin_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    66: {
      normal: 'art/sprites/unicorn_idle.gif', shiny: 'art/sprites/unicorn_idle_shiny.gif',
      sheet: 'art/sprites/unicorn_sheet.png', shinySheet: 'art/sprites/unicorn_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    67: {
      normal: 'art/sprites/unicorn_mk2_idle.gif', shiny: 'art/sprites/unicorn_mk2_idle_shiny.gif',
      sheet: 'art/sprites/unicorn_mk2_sheet.png', shinySheet: 'art/sprites/unicorn_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    68: {
      normal: 'art/sprites/unicorn_oath_idle.gif', shiny: 'art/sprites/unicorn_oath_idle_shiny.gif',
      sheet: 'art/sprites/unicorn_oath_sheet.png', shinySheet: 'art/sprites/unicorn_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    69: {
      normal: 'art/sprites/saratoga_idle.gif', shiny: 'art/sprites/saratoga_idle_shiny.gif',
      sheet: 'art/sprites/saratoga_sheet.png', shinySheet: 'art/sprites/saratoga_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    70: {
      normal: 'art/sprites/saratoga_mk2_idle.gif', shiny: 'art/sprites/saratoga_mk2_idle_shiny.gif',
      sheet: 'art/sprites/saratoga_mk2_sheet.png', shinySheet: 'art/sprites/saratoga_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    71: {
      normal: 'art/sprites/saratoga_oath_idle.gif', shiny: 'art/sprites/saratoga_oath_idle_shiny.gif',
      sheet: 'art/sprites/saratoga_oath_sheet.png', shinySheet: 'art/sprites/saratoga_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    72: {
      normal: 'art/sprites/helena_idle.gif', shiny: 'art/sprites/helena_idle_shiny.gif',
      sheet: 'art/sprites/helena_sheet.png', shinySheet: 'art/sprites/helena_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    73: {
      normal: 'art/sprites/helena_mk2_idle.gif', shiny: 'art/sprites/helena_mk2_idle_shiny.gif',
      sheet: 'art/sprites/helena_mk2_sheet.png', shinySheet: 'art/sprites/helena_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    74: {
      normal: 'art/sprites/helena_oath_idle.gif', shiny: 'art/sprites/helena_oath_idle_shiny.gif',
      sheet: 'art/sprites/helena_oath_sheet.png', shinySheet: 'art/sprites/helena_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    75: {
      normal: 'art/sprites/cleveland_idle.gif', shiny: 'art/sprites/cleveland_idle_shiny.gif',
      sheet: 'art/sprites/cleveland_sheet.png', shinySheet: 'art/sprites/cleveland_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    76: {
      normal: 'art/sprites/cleveland_knight_idle.gif', shiny: 'art/sprites/cleveland_knight_idle_shiny.gif',
      sheet: 'art/sprites/cleveland_knight_sheet.png', shinySheet: 'art/sprites/cleveland_knight_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    77: {
      normal: 'art/sprites/cleveland_oath_idle.gif', shiny: 'art/sprites/cleveland_oath_idle_shiny.gif',
      sheet: 'art/sprites/cleveland_oath_sheet.png', shinySheet: 'art/sprites/cleveland_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    78: {
      normal: 'art/sprites/stlouis_idle.gif', shiny: 'art/sprites/stlouis_idle_shiny.gif',
      sheet: 'art/sprites/stlouis_sheet.png', shinySheet: 'art/sprites/stlouis_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    79: {
      normal: 'art/sprites/stlouis_spring_idle.gif', shiny: 'art/sprites/stlouis_spring_idle_shiny.gif',
      sheet: 'art/sprites/stlouis_spring_sheet.png', shinySheet: 'art/sprites/stlouis_spring_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    80: {
      normal: 'art/sprites/stlouis_luxury_idle.gif', shiny: 'art/sprites/stlouis_luxury_idle_shiny.gif',
      sheet: 'art/sprites/stlouis_luxury_sheet.png', shinySheet: 'art/sprites/stlouis_luxury_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    81: {
      normal: 'art/sprites/arkroyal_idle.gif', shiny: 'art/sprites/arkroyal_idle_shiny.gif',
      sheet: 'art/sprites/arkroyal_sheet.png', shinySheet: 'art/sprites/arkroyal_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    82: {
      normal: 'art/sprites/arkroyal_mk2_idle.gif', shiny: 'art/sprites/arkroyal_mk2_idle_shiny.gif',
      sheet: 'art/sprites/arkroyal_mk2_sheet.png', shinySheet: 'art/sprites/arkroyal_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    83: {
      normal: 'art/sprites/arkroyal_oath_idle.gif', shiny: 'art/sprites/arkroyal_oath_idle_shiny.gif',
      sheet: 'art/sprites/arkroyal_oath_sheet.png', shinySheet: 'art/sprites/arkroyal_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    84: {
      normal: 'art/sprites/london_idle.gif', shiny: 'art/sprites/london_idle_shiny.gif',
      sheet: 'art/sprites/london_sheet.png', shinySheet: 'art/sprites/london_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    85: {
      normal: 'art/sprites/london_mk2_idle.gif', shiny: 'art/sprites/london_mk2_idle_shiny.gif',
      sheet: 'art/sprites/london_mk2_sheet.png', shinySheet: 'art/sprites/london_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    86: {
      normal: 'art/sprites/london_oath_idle.gif', shiny: 'art/sprites/london_oath_idle_shiny.gif',
      sheet: 'art/sprites/london_oath_sheet.png', shinySheet: 'art/sprites/london_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    87: {
      normal: 'art/sprites/vampire_idle.gif', shiny: 'art/sprites/vampire_idle_shiny.gif',
      sheet: 'art/sprites/vampire_sheet.png', shinySheet: 'art/sprites/vampire_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    88: {
      normal: 'art/sprites/vampire_dress_idle.gif', shiny: 'art/sprites/vampire_dress_idle_shiny.gif',
      sheet: 'art/sprites/vampire_dress_sheet.png', shinySheet: 'art/sprites/vampire_dress_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    89: {
      normal: 'art/sprites/vampire_oath_idle.gif', shiny: 'art/sprites/vampire_oath_idle_shiny.gif',
      sheet: 'art/sprites/vampire_oath_sheet.png', shinySheet: 'art/sprites/vampire_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    90: {
      normal: 'art/sprites/souryuu_idle.gif', shiny: 'art/sprites/souryuu_idle_shiny.gif',
      sheet: 'art/sprites/souryuu_sheet.png', shinySheet: 'art/sprites/souryuu_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    91: {
      normal: 'art/sprites/souryuu_mk2_idle.gif', shiny: 'art/sprites/souryuu_mk2_idle_shiny.gif',
      sheet: 'art/sprites/souryuu_mk2_sheet.png', shinySheet: 'art/sprites/souryuu_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    92: {
      normal: 'art/sprites/souryuu_crane_idle.gif', shiny: 'art/sprites/souryuu_crane_idle_shiny.gif',
      sheet: 'art/sprites/souryuu_crane_sheet.png', shinySheet: 'art/sprites/souryuu_crane_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    93: {
      normal: 'art/sprites/shigure_idle.gif', shiny: 'art/sprites/shigure_idle_shiny.gif',
      sheet: 'art/sprites/shigure_sheet.png', shinySheet: 'art/sprites/shigure_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    94: {
      normal: 'art/sprites/shigure_mk2_idle.gif', shiny: 'art/sprites/shigure_mk2_idle_shiny.gif',
      sheet: 'art/sprites/shigure_mk2_sheet.png', shinySheet: 'art/sprites/shigure_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    95: {
      normal: 'art/sprites/shigure_party_idle.gif', shiny: 'art/sprites/shigure_party_idle_shiny.gif',
      sheet: 'art/sprites/shigure_party_sheet.png', shinySheet: 'art/sprites/shigure_party_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    96: {
      normal: 'art/sprites/z1_idle.gif', shiny: 'art/sprites/z1_idle_shiny.gif',
      sheet: 'art/sprites/z1_sheet.png', shinySheet: 'art/sprites/z1_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 94
    },
    97: {
      normal: 'art/sprites/z1_mk2_idle.gif', shiny: 'art/sprites/z1_mk2_idle_shiny.gif',
      sheet: 'art/sprites/z1_mk2_sheet.png', shinySheet: 'art/sprites/z1_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    98: {
      normal: 'art/sprites/z1_school_idle.gif', shiny: 'art/sprites/z1_school_idle_shiny.gif',
      sheet: 'art/sprites/z1_school_sheet.png', shinySheet: 'art/sprites/z1_school_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    99: {
      normal: 'art/sprites/dunkerque_idle.gif', shiny: 'art/sprites/dunkerque_idle_shiny.gif',
      sheet: 'art/sprites/dunkerque_sheet.png', shinySheet: 'art/sprites/dunkerque_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    100: {
      normal: 'art/sprites/dunkerque_summer_idle.gif', shiny: 'art/sprites/dunkerque_summer_idle_shiny.gif',
      sheet: 'art/sprites/dunkerque_summer_sheet.png', shinySheet: 'art/sprites/dunkerque_summer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    101: {
      normal: 'art/sprites/dunkerque_venus_idle.gif', shiny: 'art/sprites/dunkerque_venus_idle_shiny.gif',
      sheet: 'art/sprites/dunkerque_venus_sheet.png', shinySheet: 'art/sprites/dunkerque_venus_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    102: {
      normal: 'art/sprites/pamiat_idle.gif', shiny: 'art/sprites/pamiat_idle_shiny.gif',
      sheet: 'art/sprites/pamiat_sheet.png', shinySheet: 'art/sprites/pamiat_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    103: {
      normal: 'art/sprites/pamiat_mk2_idle.gif', shiny: 'art/sprites/pamiat_mk2_idle_shiny.gif',
      sheet: 'art/sprites/pamiat_mk2_sheet.png', shinySheet: 'art/sprites/pamiat_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    104: {
      normal: 'art/sprites/pamiat_prison_idle.gif', shiny: 'art/sprites/pamiat_prison_idle_shiny.gif',
      sheet: 'art/sprites/pamiat_prison_sheet.png', shinySheet: 'art/sprites/pamiat_prison_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    105: {
      normal: 'art/sprites/yatsen_idle.gif', shiny: 'art/sprites/yatsen_idle_shiny.gif',
      sheet: 'art/sprites/yatsen_sheet.png', shinySheet: 'art/sprites/yatsen_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    106: {
      normal: 'art/sprites/yatsen_mk2_idle.gif', shiny: 'art/sprites/yatsen_mk2_idle_shiny.gif',
      sheet: 'art/sprites/yatsen_mk2_sheet.png', shinySheet: 'art/sprites/yatsen_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    107: {
      normal: 'art/sprites/yatsen_oath_idle.gif', shiny: 'art/sprites/yatsen_oath_idle_shiny.gif',
      sheet: 'art/sprites/yatsen_oath_sheet.png', shinySheet: 'art/sprites/yatsen_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    108: {
      normal: 'art/sprites/ninghai_idle.gif', shiny: 'art/sprites/ninghai_idle_shiny.gif',
      sheet: 'art/sprites/ninghai_sheet.png', shinySheet: 'art/sprites/ninghai_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 95
    },
    109: {
      normal: 'art/sprites/ninghai_mk2_idle.gif', shiny: 'art/sprites/ninghai_mk2_idle_shiny.gif',
      sheet: 'art/sprites/ninghai_mk2_sheet.png', shinySheet: 'art/sprites/ninghai_mk2_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    110: {
      normal: 'art/sprites/gneisenau_idle.gif', shiny: 'art/sprites/gneisenau_idle_shiny.gif',
      sheet: 'art/sprites/gneisenau_sheet.png', shinySheet: 'art/sprites/gneisenau_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    111: {
      normal: 'art/sprites/gneisenau_succubus_idle.gif', shiny: 'art/sprites/gneisenau_succubus_idle_shiny.gif',
      sheet: 'art/sprites/gneisenau_succubus_sheet.png', shinySheet: 'art/sprites/gneisenau_succubus_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    112: {
      normal: 'art/sprites/cesare_idle.gif', shiny: 'art/sprites/cesare_idle_shiny.gif',
      sheet: 'art/sprites/cesare_sheet.png', shinySheet: 'art/sprites/cesare_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    113: {
      normal: 'art/sprites/cesare_summer_idle.gif', shiny: 'art/sprites/cesare_summer_idle_shiny.gif',
      sheet: 'art/sprites/cesare_summer_sheet.png', shinySheet: 'art/sprites/cesare_summer_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 99
    },
    114: {
      normal: 'art/sprites/sirius_idle.gif', shiny: 'art/sprites/sirius_idle_shiny.gif',
      sheet: 'art/sprites/sirius_sheet.png', shinySheet: 'art/sprites/sirius_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    115: {
      normal: 'art/sprites/sirius_qipao_idle.gif', shiny: 'art/sprites/sirius_qipao_idle_shiny.gif',
      sheet: 'art/sprites/sirius_qipao_sheet.png', shinySheet: 'art/sprites/sirius_qipao_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    116: {
      normal: 'art/sprites/sirius_bunny_idle.gif', shiny: 'art/sprites/sirius_bunny_idle_shiny.gif',
      sheet: 'art/sprites/sirius_bunny_sheet.png', shinySheet: 'art/sprites/sirius_bunny_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    117: {
      normal: 'art/sprites/taihou_idle.gif', shiny: 'art/sprites/taihou_idle_shiny.gif',
      sheet: 'art/sprites/taihou_sheet.png', shinySheet: 'art/sprites/taihou_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    118: {
      normal: 'art/sprites/taihou_beach_idle.gif', shiny: 'art/sprites/taihou_beach_idle_shiny.gif',
      sheet: 'art/sprites/taihou_beach_sheet.png', shinySheet: 'art/sprites/taihou_beach_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    119: {
      normal: 'art/sprites/taihou_qipao_idle.gif', shiny: 'art/sprites/taihou_qipao_idle_shiny.gif',
      sheet: 'art/sprites/taihou_qipao_sheet.png', shinySheet: 'art/sprites/taihou_qipao_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    120: {
      normal: 'art/sprites/bremerton_idle.gif', shiny: 'art/sprites/bremerton_idle_shiny.gif',
      sheet: 'art/sprites/bremerton_sheet.png', shinySheet: 'art/sprites/bremerton_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    121: {
      normal: 'art/sprites/bremerton_kungfu_idle.gif', shiny: 'art/sprites/bremerton_kungfu_idle_shiny.gif',
      sheet: 'art/sprites/bremerton_kungfu_sheet.png', shinySheet: 'art/sprites/bremerton_kungfu_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    122: {
      normal: 'art/sprites/bremerton_lounge_idle.gif', shiny: 'art/sprites/bremerton_lounge_idle_shiny.gif',
      sheet: 'art/sprites/bremerton_lounge_sheet.png', shinySheet: 'art/sprites/bremerton_lounge_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    123: {
      normal: 'art/sprites/owari_idle.gif', shiny: 'art/sprites/owari_idle_shiny.gif',
      sheet: 'art/sprites/owari_sheet.png', shinySheet: 'art/sprites/owari_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    124: {
      normal: 'art/sprites/owari_swim_idle.gif', shiny: 'art/sprites/owari_swim_idle_shiny.gif',
      sheet: 'art/sprites/owari_swim_sheet.png', shinySheet: 'art/sprites/owari_swim_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    125: {
      normal: 'art/sprites/owari_oath_idle.gif', shiny: 'art/sprites/owari_oath_idle_shiny.gif',
      sheet: 'art/sprites/owari_oath_sheet.png', shinySheet: 'art/sprites/owari_oath_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    126: {
      normal: 'art/sprites/baltimore_idle.gif', shiny: 'art/sprites/baltimore_idle_shiny.gif',
      sheet: 'art/sprites/baltimore_sheet.png', shinySheet: 'art/sprites/baltimore_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    127: {
      normal: 'art/sprites/baltimore_race_idle.gif', shiny: 'art/sprites/baltimore_race_idle_shiny.gif',
      sheet: 'art/sprites/baltimore_race_sheet.png', shinySheet: 'art/sprites/baltimore_race_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    128: {
      normal: 'art/sprites/atago_idle.gif', shiny: 'art/sprites/atago_idle_shiny.gif',
      sheet: 'art/sprites/atago_sheet.png', shinySheet: 'art/sprites/atago_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    129: {
      normal: 'art/sprites/atago_wolf_idle.gif', shiny: 'art/sprites/atago_wolf_idle_shiny.gif',
      sheet: 'art/sprites/atago_wolf_sheet.png', shinySheet: 'art/sprites/atago_wolf_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    130: {
      normal: 'art/sprites/pola_idle.gif', shiny: 'art/sprites/pola_idle_shiny.gif',
      sheet: 'art/sprites/pola_sheet.png', shinySheet: 'art/sprites/pola_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    131: {
      normal: 'art/sprites/pola_swim_idle.gif', shiny: 'art/sprites/pola_swim_idle_shiny.gif',
      sheet: 'art/sprites/pola_swim_sheet.png', shinySheet: 'art/sprites/pola_swim_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    132: {
      normal: 'art/sprites/implacable_idle.gif', shiny: 'art/sprites/implacable_idle_shiny.gif',
      sheet: 'art/sprites/implacable_sheet.png', shinySheet: 'art/sprites/implacable_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    133: {
      normal: 'art/sprites/implacable_office_idle.gif', shiny: 'art/sprites/implacable_office_idle_shiny.gif',
      sheet: 'art/sprites/implacable_office_sheet.png', shinySheet: 'art/sprites/implacable_office_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    134: {
      normal: 'art/sprites/mogador_idle.gif', shiny: 'art/sprites/mogador_idle_shiny.gif',
      sheet: 'art/sprites/mogador_sheet.png', shinySheet: 'art/sprites/mogador_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 97
    },
    135: {
      normal: 'art/sprites/mogador_swim_idle.gif', shiny: 'art/sprites/mogador_swim_idle_shiny.gif',
      sheet: 'art/sprites/mogador_swim_sheet.png', shinySheet: 'art/sprites/mogador_swim_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    136: {
      normal: 'art/sprites/alsace_idle.gif', shiny: 'art/sprites/alsace_idle_shiny.gif',
      sheet: 'art/sprites/alsace_sheet.png', shinySheet: 'art/sprites/alsace_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    137: {
      normal: 'art/sprites/alsace_swim_idle.gif', shiny: 'art/sprites/alsace_swim_idle_shiny.gif',
      sheet: 'art/sprites/alsace_swim_sheet.png', shinySheet: 'art/sprites/alsace_swim_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    138: {
      normal: 'art/sprites/nakhimov_idle.gif', shiny: 'art/sprites/nakhimov_idle_shiny.gif',
      sheet: 'art/sprites/nakhimov_sheet.png', shinySheet: 'art/sprites/nakhimov_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    },
    139: {
      normal: 'art/sprites/nakhimov_bunny_idle.gif', shiny: 'art/sprites/nakhimov_bunny_idle_shiny.gif',
      sheet: 'art/sprites/nakhimov_bunny_sheet.png', shinySheet: 'art/sprites/nakhimov_bunny_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 100
    },
    140: {
      normal: 'art/sprites/hindenburg_idle.gif', shiny: 'art/sprites/hindenburg_idle_shiny.gif',
      sheet: 'art/sprites/hindenburg_sheet.png', shinySheet: 'art/sprites/hindenburg_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    141: {
      normal: 'art/sprites/aegir_idle.gif', shiny: 'art/sprites/aegir_idle_shiny.gif',
      sheet: 'art/sprites/aegir_sheet.png', shinySheet: 'art/sprites/aegir_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 103
    },
    142: {
      normal: 'art/sprites/shinano_idle.gif', shiny: 'art/sprites/shinano_idle_shiny.gif',
      sheet: 'art/sprites/shinano_sheet.png', shinySheet: 'art/sprites/shinano_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 104
    },
    143: {
      normal: 'art/sprites/musashi_idle.gif', shiny: 'art/sprites/musashi_idle_shiny.gif',
      sheet: 'art/sprites/musashi_sheet.png', shinySheet: 'art/sprites/musashi_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 104
    },
    144: {
      normal: 'art/sprites/yorktown_ii_idle.gif', shiny: 'art/sprites/yorktown_ii_idle_shiny.gif',
      sheet: 'art/sprites/yorktown_ii_sheet.png', shinySheet: 'art/sprites/yorktown_ii_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 103
    },
    145: {
      normal: 'art/sprites/lion_idle.gif', shiny: 'art/sprites/lion_idle_shiny.gif',
      sheet: 'art/sprites/lion_sheet.png', shinySheet: 'art/sprites/lion_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 103
    },
    146: {
      normal: 'art/sprites/enterprise_idle.gif',
      shiny: 'art/sprites/enterprise_idle_shiny.gif',
      sheet: 'art/sprites/enterprise_sheet.png',
      shinySheet: 'art/sprites/enterprise_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    147: {
      normal: 'art/sprites/ulrich_idle.gif', shiny: 'art/sprites/ulrich_idle_shiny.gif',
      sheet: 'art/sprites/ulrich_sheet.png', shinySheet: 'art/sprites/ulrich_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
    },
    148: {
      normal: 'art/sprites/soyuz_idle.gif', shiny: 'art/sprites/soyuz_idle_shiny.gif',
      sheet: 'art/sprites/soyuz_sheet.png', shinySheet: 'art/sprites/soyuz_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 104
    },
    149: {
      normal: 'art/sprites/observer_zero_idle.gif', shiny: 'art/sprites/observer_zero_idle_shiny.gif',
      sheet: 'art/sprites/observer_zero_sheet.png', shinySheet: 'art/sprites/observer_zero_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 108
    },
    150: {
      normal: 'art/sprites/fantasque_idle.gif', shiny: 'art/sprites/fantasque_idle_shiny.gif',
      sheet: 'art/sprites/fantasque_sheet.png', shinySheet: 'art/sprites/fantasque_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 108
    },
    9001: {
      normal: 'art/sprites/yuanshen_idle.gif', shiny: 'art/sprites/yuanshen_idle_shiny.gif',
      sheet: 'art/sprites/yuanshen_sheet.png', shinySheet: 'art/sprites/yuanshen_sheet_shiny.png',
      frameSize: 160, frameCount: 25,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 15,16,16,17, 0,1,2,1, 18,19,19,20, 0,3],
      idleFps: 4.8,
      daycareIdleStart: 9, daycareIdleCount: 6,
      daycareSeq: [9,10,11,12,13,14, 9,10,11,12,13,14, 3, 15,16,16,17, 9,10,11,12,13,14, 18,19,19,20],
      daycareFps: 5.0,
      walkStart: 21, walkCount: 4, walkFps: 6.5,
      stageSize: 98
    },
    9002: {
      normal: 'art/sprites/elaina_idle.gif', shiny: 'art/sprites/elaina_idle_shiny.gif',
      sheet: 'art/sprites/elaina_sheet.png', shinySheet: 'art/sprites/elaina_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 98
    }
  };

  // 512×512 全身高清透明大图注册表（点击信息卡或图鉴头像查看；闪光/无大图角色自动回退放大像素动态图）
  Astral.HD_PORTRAITS = {};
  for (let _pid = 4; _pid <= 150; _pid++) Astral.HD_PORTRAITS[_pid] = 'art/portraits/p_' + _pid + '.png';
  Astral.HD_PORTRAITS[9001] = 'art/portraits/p_9001.png';
  Astral.HD_PORTRAITS[9002] = 'art/portraits/p_9002.png';

  Astral.getHdPortraitUrl = function (speciesId, isShiny) {
    if (isShiny) return null;
    return (Astral.HD_PORTRAITS && Astral.HD_PORTRAITS[speciesId]) || null;
  };

  // 第九世代 6 种累计经验曲线
  Astral.growthTotalExp = function (growth, level) {
    const n = Math.max(1, Math.min(100, level || 1));
    if (n <= 1) return 0;
    const n2 = n * n, n3 = n2 * n;
    if (growth === 'erratic') {
      if (n < 50) return Math.floor((n3 * (100 - n)) / 50);
      if (n < 68) return Math.floor((n3 * (150 - n)) / 100);
      if (n < 98) return Math.floor((n3 * Math.floor((1911 - 10 * n) / 3)) / 500);
      return Math.floor((n3 * (160 - n)) / 100);
    }
    if (growth === 'fast') return Math.floor((4 * n3) / 5);
    if (growth === 'medium_slow') return Math.max(0, Math.floor((6 / 5) * n3 - 15 * n2 + 100 * n - 140));
    if (growth === 'slow') return Math.floor((5 * n3) / 4);
    if (growth === 'fluctuating') {
      if (n < 15) return Math.floor((n3 * (Math.floor((n + 1) / 3) + 24)) / 50);
      if (n < 36) return Math.floor((n3 * (n + 14)) / 50);
      return Math.floor((n3 * (Math.floor(n / 2) + 32)) / 50);
    }
    return n3;
  };

  Astral.getExpToNextLevel = function (level, speciesId) {
    if (level >= 100) return 0;
    const sp = Astral.getSpecies(speciesId);
    const g = (sp && sp.growthRate) || 'medium_fast';
    const base = Math.max(10, Astral.growthTotalExp(g, level + 1) - Astral.growthTotalExp(g, level));
    if (level < 50) {
      return Math.max(10, Math.round(base * 0.84));
    }
    const over = level - 49;
    const lateMult = 1.35 + 0.085 * over + 0.0028 * over * over;
    return Math.max(10, Math.round(base * lateMult));
  };

  function buildLearnset(types, baseAtk, baseSpA, customList) {
    if (customList && customList.length > 0) return customList;
    const preferPhy = baseAtk >= baseSpA;
    const byType = {
      normal:   preferPhy ? ['tackle','quick_attack','slash','body_slam','extreme_speed'] : ['echo_voice','swift','tri_attack','hyper_voice','boomburst'],
      fire:     preferPhy ? ['flame_charge','fire_fang','fire_punch','blaze_kick','flare_blitz'] : ['ember','flame_burst','flamethrower','heat_wave','fire_blast'],
      water:    preferPhy ? ['aqua_jet','razor_shell','waterfall','liquidation','aqua_tail'] : ['water_gun','water_pulse','scald','surf','hydro_pump'],
      electric: preferPhy ? ['spark','thunder_punch','zing_zap','wild_charge','volt_tackle'] : ['thunder_shock','volt_switch','discharge','thunderbolt','thunder'],
      grass:    preferPhy ? ['vine_whip','razor_leaf','seed_bomb','leaf_blade','power_whip'] : ['mega_drain','magical_leaf','giga_drain','energy_ball','leaf_storm'],
      ice:      preferPhy ? ['ice_shard','ice_fang','ice_punch','icicle_crash'] : ['powder_snow','aurora_beam','freeze_dry','ice_beam','blizzard'],
      fighting: preferPhy ? ['mach_punch','brick_break','drain_punch','cross_chop','close_combat'] : ['vacuum_wave','aura_sphere','focus_blast'],
      poison:   preferPhy ? ['poison_sting','poison_fang','poison_jab','gunk_shot'] : ['acid','venoshock','sludge_bomb','sludge_wave'],
      ground:   preferPhy ? ['bulldoze','drill_run','high_horsepower','earthquake'] : ['mud_shot','earth_power'],
      flying:   preferPhy ? ['peck','aerial_ace','acrobatics','brave_bird'] : ['air_cutter','air_slash','hurricane'],
      psychic:  preferPhy ? ['psycho_cut','zen_headbutt','psychic_fangs'] : ['confusion','psybeam','psyshock','psychic','psystrike'],
      bug:      preferPhy ? ['bug_bite','x_scissor','leech_life','megahorn'] : ['silver_wind','signal_beam','bug_buzz'],
      rock:     preferPhy ? ['rock_throw','rock_slide','stone_edge'] : ['ancient_power','power_gem','meteor_beam'],
      ghost:    preferPhy ? ['shadow_sneak','shadow_punch','shadow_claw','phantom_force'] : ['hex','shadow_ball','astral_barrage'],
      dragon:   preferPhy ? ['dragon_claw','dragon_rush','outrage'] : ['twister','dragon_pulse','draco_meteor'],
      dark:     preferPhy ? ['bite','sucker_punch','night_slash','crunch','knock_off'] : ['snarl','dark_pulse','fiery_wrath'],
      steel:    preferPhy ? ['bullet_punch','metal_claw','smart_strike','iron_head','meteor_mash'] : ['mirror_shot','flash_cannon','steel_beam'],
      fairy:    preferPhy ? ['spirit_break','play_rough'] : ['disarm_voice','draining_kiss','dazzling_gleam','moonblast']
    };
    const lvs = [1, 10, 18, 28, 38, 48];
    const out = [], used = {};
    const add = function (id, lv) {
      if (!id || !Astral.MOVE_POOL[id] || used[id]) return;
      used[id] = true;
      out.push({ lv: lv, id: id });
    };
    const pList = byType[types[0]] || byType.normal;
    add(pList[0], 1);
    if (types[1] && byType[types[1]]) add(byType[types[1]][0], 5);
    for (let i = 1; i < pList.length; i++) add(pList[i], lvs[Math.min(i, lvs.length - 1)]);
    if (types[1] && byType[types[1]]) {
      const sList = byType[types[1]];
      if (sList[1]) add(sList[1], 16);
      if (sList[2]) add(sList[2], 32);
      if (sList[3]) add(sList[3], 44);
    }
    const cov = {
      fire: 'flash_cannon', water: 'ice_beam', electric: 'quick_attack', steel: 'fire_punch',
      ice: 'water_pulse', dragon: 'flamethrower', fairy: 'psychic', dark: 'iron_head',
      ghost: 'dark_pulse', psychic: 'dazzling_gleam', fighting: 'stone_edge', ground: 'rock_slide'
    };
    if (cov[types[0]]) add(cov[types[0]], 24);
    out.sort(function (a, b) { return a.lv - b.lv; });
    return out;
  }

  const CUSTOM_LS = {
    1:  [{lv:1,id:'ember'},{lv:1,id:'quick_attack'},{lv:10,id:'flame_burst'},{lv:16,id:'bullet_punch'},{lv:22,id:'flash_cannon'},{lv:32,id:'flamethrower'},{lv:42,id:'steel_beam'},{lv:52,id:'fire_blast'}],
    4:  [{lv:1,id:'water_gun'},{lv:1,id:'aqua_jet'},{lv:10,id:'water_pulse'},{lv:16,id:'aerial_ace'},{lv:24,id:'waterfall'},{lv:34,id:'acrobatics'},{lv:44,id:'brave_bird'},{lv:54,id:'hydro_pump'}],
    7:  [{lv:1,id:'spark'},{lv:1,id:'quick_attack'},{lv:10,id:'thunder_shock'},{lv:16,id:'night_slash'},{lv:25,id:'wild_charge'},{lv:34,id:'knock_off'},{lv:45,id:'volt_tackle'},{lv:55,id:'dark_pulse'}],
    10: [{lv:1,id:'metal_claw'},{lv:1,id:'tackle'},{lv:10,id:'mirror_shot'},{lv:16,id:'flame_burst'},{lv:24,id:'iron_head'},{lv:36,id:'flash_cannon'},{lv:46,id:'flamethrower'},{lv:56,id:'meteor_mash'}],
    140:[{lv:1,id:'snarl'},{lv:1,id:'ember'},{lv:16,id:'flame_burst'},{lv:26,id:'dark_pulse'},{lv:38,id:'flamethrower'},{lv:48,id:'fiery_wrath'},{lv:58,id:'heat_wave'},{lv:68,id:'fire_blast'}],
    141:[{lv:1,id:'twister'},{lv:1,id:'water_pulse'},{lv:16,id:'dragon_pulse'},{lv:26,id:'scald'},{lv:38,id:'flash_cannon'},{lv:48,id:'surf'},{lv:58,id:'hydro_pump'},{lv:68,id:'draco_meteor'}],
    142:[{lv:1,id:'confusion'},{lv:1,id:'air_cutter'},{lv:16,id:'psybeam'},{lv:26,id:'air_slash'},{lv:38,id:'psyshock'},{lv:48,id:'psychic'},{lv:58,id:'hurricane'},{lv:68,id:'psystrike'}],
    143:[{lv:1,id:'thunder_shock'},{lv:1,id:'mirror_shot'},{lv:16,id:'discharge'},{lv:26,id:'iron_head'},{lv:38,id:'flash_cannon'},{lv:48,id:'thunderbolt'},{lv:58,id:'steel_beam'},{lv:68,id:'thunder'}],
    144:[{lv:1,id:'air_cutter'},{lv:1,id:'disarm_voice'},{lv:16,id:'air_slash'},{lv:26,id:'dazzling_gleam'},{lv:38,id:'energy_ball'},{lv:48,id:'hurricane'},{lv:58,id:'moonblast'},{lv:68,id:'leaf_storm'}],
    145:[{lv:1,id:'metal_claw'},{lv:1,id:'ember'},{lv:16,id:'iron_head'},{lv:26,id:'flame_burst'},{lv:38,id:'flash_cannon'},{lv:48,id:'flamethrower'},{lv:58,id:'meteor_mash'},{lv:68,id:'fire_blast'}],
    146:[{lv:1,id:'ember'},{lv:1,id:'peck'},{lv:12,id:'flame_burst'},{lv:20,id:'air_slash'},{lv:30,id:'flamethrower'},{lv:40,id:'heat_wave'},{lv:50,id:'hurricane'},{lv:60,id:'fire_blast'}],
    147:[{lv:1,id:'snarl'},{lv:1,id:'metal_claw'},{lv:16,id:'night_slash'},{lv:26,id:'iron_head'},{lv:38,id:'crunch'},{lv:48,id:'dark_pulse'},{lv:58,id:'fiery_wrath'},{lv:68,id:'meteor_mash'}],
    148:[{lv:1,id:'powder_snow'},{lv:1,id:'mirror_shot'},{lv:16,id:'aurora_beam'},{lv:26,id:'freeze_dry'},{lv:38,id:'flash_cannon'},{lv:48,id:'ice_beam'},{lv:58,id:'steel_beam'},{lv:68,id:'blizzard'}],
    149:[{lv:1,id:'confusion'},{lv:1,id:'water_pulse'},{lv:18,id:'psyshock'},{lv:28,id:'surf'},{lv:40,id:'psychic'},{lv:50,id:'hydro_pump'},{lv:60,id:'psystrike'},{lv:70,id:'astral_barrage'}],
    150:[{lv:1,id:'twister'},{lv:1,id:'ember'},{lv:18,id:'dragon_pulse'},{lv:28,id:'flamethrower'},{lv:40,id:'dragon_rush'},{lv:50,id:'fire_blast'},{lv:60,id:'draco_meteor'},{lv:70,id:'outrage'}],
    9001:[{lv:1,id:'disarm_voice'},{lv:1,id:'swift'},{lv:16,id:'draining_kiss'},{lv:26,id:'dazzling_gleam'},{lv:36,id:'play_rough'},{lv:46,id:'moonblast'},{lv:56,id:'psychic'},{lv:66,id:'starlight_nova'}],
    9002:[{lv:1,id:'confusion'},{lv:1,id:'snarl'},{lv:16,id:'psybeam'},{lv:26,id:'dark_pulse'},{lv:36,id:'psyshock'},{lv:46,id:'psychic'},{lv:56,id:'fiery_wrath'},{lv:66,id:'psystrike'}]
  };
  CUSTOM_LS[2] = CUSTOM_LS[3] = CUSTOM_LS[1];
  CUSTOM_LS[5] = CUSTOM_LS[6] = CUSTOM_LS[4];
  CUSTOM_LS[8] = CUSTOM_LS[9] = CUSTOM_LS[7];
  CUSTOM_LS[11] = CUSTOM_LS[12] = CUSTOM_LS[10];

  // [id, name, types, factionKey(仅占位配色), rarity, [HP,Atk,Def,SpA,SpD,Spe], evoLv, evoTo, familyId, growth, baseExp]
  const CORE = [
    [1,  '拉菲',           ['fire'],             'eagle',     4, [50,52,46,58,48,58],   16, 2,  1,  'medium_slow', 64],
    [2,  '拉菲·改造',      ['fire','steel'],     'eagle',     4, [64,68,60,78,62,78],   36, 3,  1,  'medium_slow', 142],
    [3,  '拉菲·誓约',      ['fire','steel'],     'eagle',     4, [80,84,74,105,81,100], null, null, 1,'medium_slow', 236],
    [4,  '标枪',           ['water'],            'royal',     4, [48,55,44,48,49,68],   16, 5,  4,  'medium_slow', 64],
    [5,  '标枪·改造',      ['water','flying'],   'royal',     4, [62,73,56,62,62,95],   36, 6,  4,  'medium_slow', 142],
    [6,  '标枪·誓约',      ['water','flying'],   'royal',     4, [76,95,70,82,79,120],  null, null, 4,'medium_slow', 236],
    [7,  '绫波',           ['electric'],         'sakura',    4, [44,72,38,52,40,68],   16, 8,  7,  'medium_slow', 64],
    [8,  '绫波·改造',      ['electric','dark'],  'sakura',    4, [56,94,48,68,52,94],   36, 9,  7,  'medium_slow', 142],
    [9,  '绫波·誓约',      ['electric','dark'],  'sakura',    4, [70,122,62,88,68,115], null, null, 7,'medium_slow', 236],
    [10, 'Z23',            ['steel'],            'ironblood', 4, [52,58,54,54,50,48],   16, 11, 10, 'medium_slow', 65],
    [11, 'Z23·改造',       ['steel','fire'],     'ironblood', 4, [68,78,70,72,64,62],   36, 12, 10, 'medium_slow', 144],
    [12, 'Z23·誓约',       ['steel','fire'],     'ironblood', 4, [84,100,88,94,80,80],  null, null, 10,'medium_slow', 238],
    // N组实装（No.013 ~ No.032，9 家族进化链）
    [13, '小天鹅',             ['water'],             'royal',     1, [45,38,37,46,46,48],    16, 14,   13, 'fast',        54],
    [14, '小天鹅·改造',        ['water'],             'royal',     2, [58,48,48,64,62,72],    32, 15,   13, 'fast',        120],
    [15, '小天鹅·海滨的十字星',['water','fairy'],     'royal',     3, [75,62,64,88,83,90],    null, null, 13, 'fast',        188],
    [16, '内华达',             ['steel'],             'eagle',     1, [58,50,54,44,36,26],    16, 17,   16, 'medium_fast', 58],
    [17, '内华达·改造',        ['steel'],             'eagle',     2, [76,70,74,60,50,34],    32, 18,   16, 'medium_fast', 126],
    [18, '内华达·华贵的盛宴',  ['steel','fire'],      'eagle',     3, [96,92,92,78,66,46],    null, null, 16, 'medium_fast', 194],
    [19, '卡辛',               ['normal'],            'eagle',     1, [50,46,42,35,40,47],    20, 20,   19, 'fast',        55],
    [20, '卡辛·改造',          ['normal','ground'],   'eagle',     2, [76,72,66,52,62,72],    null, null, 19, 'fast',        140],
    [21, '唐斯',               ['fire'],              'eagle',     1, [46,52,38,40,36,48],    20, 22,   21, 'fast',        55],
    [22, '唐斯·改造',          ['fire','normal'],     'eagle',     2, [68,80,58,62,56,76],    null, null, 21, 'fast',        140],
    [23, '突击者',             ['flying'],            'eagle',     1, [42,40,34,58,44,48],    20, 24,   23, 'medium_fast', 58],
    [24, '突击者·改造',        ['flying','fire'],     'eagle',     2, [60,58,50,96,66,78],    null, null, 23, 'medium_fast', 146],
    [25, '利安得',             ['steel'],             'royal',     1, [46,42,44,50,46,40],    20, 26,   25, 'medium_fast', 58],
    [26, '利安得·改造',        ['steel','water'],     'royal',     2, [70,64,66,78,72,60],    null, null, 25, 'medium_fast', 146],
    [27, '狐提',               ['normal'],            'royal',     1, [40,46,35,38,42,59],    20, 28,   27, 'fast',        54],
    [28, '狐提·改造',          ['normal','flying'],   'royal',     2, [58,72,54,58,64,94],    null, null, 27, 'fast',        138],
    [29, '不知火',             ['ghost'],             'sakura',    1, [38,54,34,48,40,54],    20, 30,   29, 'fast',        58],
    [30, '不知火·改造',        ['ghost','dark'],      'sakura',    2, [56,86,50,76,60,84],    null, null, 29, 'fast',        146],
    [31, '卡尔斯鲁厄',         ['steel'],             'ironblood', 1, [46,48,44,48,40,44],    20, 32,   31, 'medium_fast', 58],
    [32, '卡尔斯鲁厄·改造',    ['steel','electric'],  'ironblood', 2, [68,76,66,74,62,70],    null, null, 31, 'medium_fast', 148],
    // R组实装（No.033 ~ No.065，12 家族进化链）
    [33, '波特兰',             ['steel'],             'eagle',     2, [54,48,56,50,45,45],    18, 34,   33, 'medium_fast', 70],
    [34, '波特兰·改造',        ['steel','fire'],      'eagle',     3, [72,66,76,68,60,58],    36, 35,   33, 'medium_fast', 142],
    [35, '波特兰·学院',        ['steel','fire'],      'eagle',     4, [90,82,94,86,76,72],    null, null, 33, 'medium_fast', 208],
    [36, '长岛',               ['ghost'],             'eagle',     2, [48,42,40,58,51,55],    18, 37,   36, 'fast',        68],
    [37, '长岛·改造',          ['ghost','flying'],    'eagle',     3, [62,54,54,80,68,78],    36, 38,   36, 'fast',        140],
    [38, '长岛·干物三连！',    ['ghost','electric'],  'eagle',     4, [78,66,66,102,86,98],   null, null, 36, 'fast',        206],
    [39, '哈曼',               ['electric'],          'eagle',     2, [46,54,42,48,48,62],    18, 40,   39, 'fast',        68],
    [40, '哈曼·改造',          ['electric'],          'eagle',     3, [60,72,56,64,62,86],    36, 41,   39, 'fast',        140],
    [41, '哈曼·盛夏',          ['electric','water'],  'eagle',     4, [74,92,68,82,76,108],   null, null, 39, 'fast',        206],
    [42, '火奴鲁鲁',           ['fire'],              'eagle',     2, [52,55,46,58,45,50],    18, 43,   42, 'medium_fast', 70],
    [43, '火奴鲁鲁·盛夏',      ['fire','water'],      'eagle',     3, [68,74,60,80,60,66],    36, 44,   42, 'medium_fast', 144],
    [44, '火奴鲁鲁·祭典',      ['fire','fairy'],      'eagle',     4, [86,90,74,102,76,80],   null, null, 42, 'medium_fast', 212],
    [45, '阿贾克斯',           ['dark'],              'royal',     2, [46,54,44,58,48,54],    18, 46,   45, 'medium_fast', 70],
    [46, '阿贾克斯·改造',      ['dark','psychic'],    'royal',     3, [62,72,58,80,64,72],    36, 47,   45, 'medium_fast', 144],
    [47, '阿贾克斯·晚宴',      ['dark','fairy'],      'royal',     4, [78,88,70,102,80,90],   null, null, 45, 'medium_fast', 212],
    [48, '命运女神',           ['fairy'],             'royal',     2, [48,42,44,56,58,54],    18, 49,   48, 'fast',        68],
    [49, '命运女神·改造',      ['fairy','flying'],    'royal',     3, [64,56,56,76,76,74],    36, 50,   48, 'fast',        140],
    [50, '命运女神·晴空',      ['fairy','flying'],    'royal',     4, [80,68,72,96,96,90],    null, null, 48, 'fast',        208],
    [51, '山城',               ['fire'],              'sakura',    2, [58,60,58,50,42,34],    18, 52,   51, 'medium_fast', 72],
    [52, '山城·改造',          ['fire','rock'],       'sakura',    3, [76,80,76,68,56,46],    36, 53,   51, 'medium_fast', 144],
    [53, '山城·誓约',          ['fire','fairy'],      'sakura',    4, [96,100,96,86,70,60],   null, null, 51, 'medium_fast', 214],
    [54, '扶桑',               ['fire'],              'sakura',    2, [56,56,56,56,48,34],    18, 55,   54, 'medium_fast', 72],
    [55, '扶桑·改造',          ['fire','psychic'],    'sakura',    3, [74,74,74,76,62,46],    36, 56,   54, 'medium_fast', 144],
    [56, '扶桑·春装',          ['fire','grass'],      'sakura',    4, [92,92,90,98,78,58],    null, null, 54, 'medium_fast', 214],
    [57, '祥凤',               ['flying'],            'sakura',    2, [48,40,42,62,54,56],    18, 58,   57, 'medium_fast', 70],
    [58, '祥凤·改造',          ['flying','fairy'],    'sakura',    3, [64,52,56,84,72,74],    36, 59,   57, 'medium_fast', 142],
    [59, '祥凤·魔女',          ['ghost','fairy'],     'sakura',    4, [78,66,68,106,88,92],   null, null, 57, 'medium_fast', 210],
    [60, '莱比锡',             ['poison'],            'ironblood', 2, [48,48,46,58,52,52],    24, 61,   60, 'medium_fast', 72],
    [61, '莱比锡·改造',        ['poison','steel'],    'ironblood', 3, [72,72,70,88,76,78],    null, null, 60, 'medium_fast', 162],
    [62, '特伦托',             ['grass'],             'sardegna',  2, [54,56,54,50,46,46],    24, 63,   62, 'medium_fast', 72],
    [63, '特伦托·盛夏',        ['grass','water'],     'sardegna',  3, [80,84,80,74,68,70],    null, null, 62, 'medium_fast', 162],
    [64, '福尔班',             ['fairy'],             'iris',      2, [48,54,44,54,48,62],    24, 65,   64, 'fast',        74],
    [65, '福尔班·誓约',        ['fairy','steel'],     'iris',      4, [74,84,66,88,78,98],    null, null, 64, 'fast',        204],
    // SR组实装（No.066 ~ No.113，17 家族进化链）
    [66, '独角兽',                 ['fairy'],             'royal',     3, [56,36,46,64,66,54],    22, 67,  66,  'medium_fast', 84],
    [67, '独角兽·改造',            ['fairy','flying'],    'royal',     4, [72,48,58,86,84,72],    40, 68,  66,  'medium_fast', 158],
    [68, '独角兽·誓约',            ['fairy','flying'],    'royal',     4, [84,58,72,108,106,92],  null, null, 66, 'medium_fast', 232],
    [69, '萨拉托加',               ['fire'],              'eagle',     3, [50,42,42,70,54,64],    22, 70,  69,  'medium_fast', 84],
    [70, '萨拉托加·改造',          ['fire','flying'],     'eagle',     4, [66,54,54,92,68,86],    40, 71,  69,  'medium_fast', 158],
    [71, '萨拉托加·誓约',          ['fire','flying'],     'eagle',     4, [80,66,68,116,86,104],  null, null, 69, 'medium_fast', 232],
    [72, '海伦娜',                 ['psychic'],           'eagle',     3, [48,38,44,72,64,58],    22, 73,  72,  'medium_fast', 84],
    [73, '海伦娜·改造',            ['psychic','water'],   'eagle',     4, [64,48,56,94,82,78],    40, 74,  72,  'medium_fast', 158],
    [74, '海伦娜·誓约',            ['psychic','water'],   'eagle',     4, [78,60,68,118,102,96],  null, null, 72, 'medium_fast', 232],
    [75, '克利夫兰',               ['fighting'],          'eagle',     3, [54,62,52,50,48,58],    22, 76,  75,  'medium_fast', 84],
    [76, '克利夫兰·骑士之夜',      ['fighting','steel'],  'eagle',     4, [72,82,68,66,64,74],    40, 77,  75,  'medium_fast', 158],
    [77, '克利夫兰·誓约',          ['fighting','steel'],  'eagle',     4, [88,100,84,80,78,94],   null, null, 75, 'medium_fast', 232],
    [78, '圣路易斯',               ['water'],             'eagle',     3, [52,46,48,66,56,56],    22, 79,  78,  'medium_fast', 84],
    [79, '圣路易斯·春之华',        ['water','electric'],  'eagle',     4, [68,58,62,88,74,72],    40, 80,  78,  'medium_fast', 158],
    [80, '圣路易斯·Luxury Handle', ['water','electric'],  'eagle',     4, [84,72,76,108,90,92],   null, null, 78, 'medium_fast', 232],
    [81, '皇家方舟',               ['dark'],              'royal',     3, [52,68,48,56,48,52],    22, 82,  81,  'medium_fast', 84],
    [82, '皇家方舟·改造',          ['dark','flying'],     'royal',     4, [68,90,62,74,62,66],    40, 83,  81,  'medium_fast', 158],
    [83, '皇家方舟·誓约',          ['dark','flying'],     'royal',     4, [84,112,78,90,76,82],   null, null, 81, 'medium_fast', 232],
    [84, '伦敦',                   ['steel'],             'royal',     3, [50,48,50,64,58,52],    22, 85,  84,  'medium_fast', 84],
    [85, '伦敦·改造',              ['steel','psychic'],   'royal',     4, [66,64,64,86,74,68],    40, 86,  84,  'medium_fast', 158],
    [86, '伦敦·誓约',              ['steel','psychic'],   'royal',     4, [80,78,78,106,92,86],   null, null, 84, 'medium_fast', 232],
    [87, '吸血鬼',                 ['ghost'],             'royal',     3, [46,60,40,58,48,70],    22, 88,  87,  'medium_fast', 84],
    [88, '吸血鬼·夜姬的正装',      ['ghost','dark'],      'royal',     4, [60,78,52,76,64,92],    40, 89,  87,  'medium_fast', 158],
    [89, '吸血鬼·誓约',            ['ghost','dark'],      'royal',     4, [74,98,64,92,80,114],   null, null, 87, 'medium_fast', 232],
    [90, '苍龙',                   ['dragon'],            'sakura',    3, [50,50,46,68,52,58],    22, 91,  90,  'medium_fast', 84],
    [91, '苍龙·改造',              ['dragon','flying'],   'sakura',    4, [66,66,60,90,68,74],    40, 92,  90,  'medium_fast', 158],
    [92, '苍龙·松间鹤',            ['dragon','flying'],   'sakura',    4, [80,80,74,110,86,94],   null, null, 90, 'medium_fast', 232],
    [93, '时雨',                   ['water'],             'sakura',    3, [48,60,40,50,48,76],    22, 94,  93,  'medium_fast', 84],
    [94, '时雨·改造',              ['water','dark'],      'sakura',    4, [62,80,52,64,64,100],   40, 95,  93,  'medium_fast', 158],
    [95, '时雨·晚会幸运星！',      ['water','dark'],      'sakura',    4, [76,98,64,80,80,122],   null, null, 93, 'medium_fast', 232],
    [96, 'Z1',                     ['electric'],          'ironblood', 3, [48,56,46,52,48,72],    22, 97,  96,  'medium_fast', 84],
    [97, 'Z1·改造',                ['electric','steel'],  'ironblood', 4, [64,74,60,70,62,92],    40, 98,  96,  'medium_fast', 158],
    [98, 'Z1·叛逆的优等生',        ['electric','steel'],  'ironblood', 4, [78,90,74,88,78,114],   null, null, 96, 'medium_fast', 232],
    [99, '敦刻尔克',               ['fairy'],             'iris',      3, [54,56,48,62,56,48],    22, 100, 99,  'medium_fast', 84],
    [100,'敦刻尔克·甜蜜夏日',      ['fairy','fire'],      'iris',      4, [70,74,64,84,72,60],    40, 101, 99,  'medium_fast', 158],
    [101,'敦刻尔克·午后三时的Venus',['fairy','fire'],     'iris',      4, [84,90,78,104,88,78],   null, null, 99, 'medium_fast', 232],
    [102,'水星纪念',               ['electric'],          'northern',  3, [52,44,50,66,60,52],    22, 103, 102, 'medium_fast', 84],
    [103,'水星纪念·改造',          ['electric','ice'],    'northern',  4, [68,56,64,88,78,68],    40, 104, 102, 'medium_fast', 158],
    [104,'水星纪念·囚牢与诱惑',    ['electric','ice'],    'northern',  4, [84,70,80,108,98,84],   null, null, 102,'medium_fast', 232],
    [105,'逸仙',                   ['water'],             'dragon',    3, [60,40,66,56,68,34],    22, 106, 105, 'medium_fast', 84],
    [106,'逸仙·改造',              ['water','rock'],      'dragon',    4, [80,50,88,74,90,42],    40, 107, 105, 'medium_fast', 158],
    [107,'逸仙·誓约',              ['water','rock'],      'dragon',    4, [96,62,110,92,112,52],  null, null, 105,'medium_fast', 232],
    [108,'宁海',                   ['fighting'],          'dragon',    3, [58,64,60,48,54,54],    30, 109, 108, 'medium_fast', 92],
    [109,'宁海·改造',              ['fighting','water'],  'dragon',    4, [86,96,90,72,84,82],    null, null, 108,'medium_fast', 218],
    [110,'格奈森瑙',               ['ghost'],             'ironblood', 3, [56,60,58,66,52,48],    30, 111, 110, 'medium_fast', 94],
    [111,'格奈森瑙·梦魇魅影',      ['ghost','dark'],      'ironblood', 4, [82,90,80,104,80,78],   null, null, 110,'medium_fast', 220],
    [112,'朱利奥·凯撒',            ['rock'],              'sardegna',  3, [60,66,62,56,48,46],    30, 113, 112, 'medium_fast', 92],
    [113,'朱利奥·凯撒·Alta marea', ['water','rock'],      'sardegna',  4, [88,98,90,84,76,76],    null, null, 112,'medium_fast', 220],
    // SSR/UR组实装（No.114 ~ No.139，11 家族进化链：稀有 11 + 史诗 15）
    [114,'天狼星',                         ['steel'],             'royal',     3, [54,64,48,56,52,64],     24, 115, 114, 'medium_fast', 96],
    [115,'天狼星·碧波青云',                ['water','fairy'],     'royal',     4, [70,82,62,76,68,80],     42, 116, 114, 'medium_fast', 172],
    [116,'天狼星·至高乐园的白兔',          ['dark','fairy'],      'royal',     4, [86,104,76,100,86,100],  null, null, 114,'medium_fast', 244],
    [117,'大凤',                           ['fire'],              'sakura',    3, [54,46,44,74,60,60],     24, 118, 117, 'medium_fast', 96],
    [118,'大凤·海滨的白日美梦',           ['fire','water'],      'sakura',    4, [70,58,58,96,78,78],     42, 119, 117, 'medium_fast', 172],
    [119,'大凤·绮愿良宵',                 ['fire','ghost'],      'sakura',    4, [88,76,74,122,96,99],    null, null, 117,'medium_fast', 246],
    [120,'布莱默顿',                       ['fighting'],          'eagle',     3, [56,68,54,48,50,60],     24, 121, 120, 'medium_fast', 94],
    [121,'布莱默顿·功夫少女！',           ['fighting','fire'],   'eagle',     4, [72,90,68,62,64,78],     42, 122, 120, 'medium_fast', 168],
    [122,'布莱默顿·悠然放松时光',         ['fighting','fairy'],  'eagle',     4, [88,110,84,78,84,94],    null, null, 120,'medium_fast', 238],
    [123,'尾张',                           ['rock'],              'sakura',    3, [60,68,58,56,50,46],     24, 124, 123, 'medium_fast', 96],
    [124,'尾张·波光潋滟',                 ['fire','water'],      'sakura',    4, [76,88,74,74,66,58],     42, 125, 123, 'medium_fast', 170],
    [125,'尾张·誓约',                     ['fire','fairy'],      'sakura',    4, [94,108,90,94,82,74],    null, null, 123,'medium_fast', 240],
    [126,'巴尔的摩',                       ['fighting'],          'eagle',     3, [58,72,56,50,52,64],     34, 127, 126, 'medium_fast', 104],
    [127,'巴尔的摩·迅疾的蓝星',           ['electric','fighting'],'eagle',    4, [86,108,82,78,78,100],   null, null, 126,'medium_fast', 234],
    [128,'爱宕',                           ['fire'],              'sakura',    3, [58,70,52,64,54,56],     34, 129, 128, 'medium_fast', 104],
    [129,'爱宕·满月之夜的狼',             ['dark','ghost'],      'sakura',    4, [86,106,76,96,80,91],    null, null, 128,'medium_fast', 236],
    [130,'波拉',                           ['steel'],             'sardegna',  3, [62,66,64,58,54,48],     34, 131, 130, 'medium_fast', 104],
    [131,'波拉·水边的事故？',             ['water','fairy'],     'sardegna',  4, [92,96,92,88,84,78],     null, null, 130,'medium_fast', 234],
    [132,'怨仇',                           ['psychic'],           'royal',     3, [60,46,52,78,66,54],     36, 133, 132, 'medium_fast', 106],
    [133,'怨仇·办公室的意外',             ['psychic','dark'],    'royal',     4, [88,74,76,118,98,86],    null, null, 132,'medium_fast', 238],
    [134,'莫加多尔',                       ['fire'],              'iris',      3, [54,78,48,54,48,72],     36, 135, 134, 'medium_fast', 106],
    [135,'莫加多尔·静谧一隅的燥热',       ['water','fire'],      'iris',      4, [82,116,72,84,78,108],   null, null, 134,'medium_fast', 238],
    [136,'阿尔萨斯',                       ['fairy'],             'iris',      3, [64,62,62,72,60,40],     36, 137, 136, 'medium_fast', 110],
    [137,'阿尔萨斯·盛夏的圣迹',           ['fairy','water'],     'iris',      4, [94,94,92,110,90,72],    null, null, 136,'medium_fast', 244],
    [138,'纳希莫夫海军上将',               ['electric'],          'northern',  3, [58,48,52,76,62,62],     36, 139, 138, 'medium_fast', 108],
    [139,'纳希莫夫海军上将·聚光灯下的初体验',['electric','fairy'],'northern', 4, [84,74,78,116,94,98],    null, null, 138,'medium_fast', 240],
    // W-01 传奇殿堂（No.140 ~ No.148，共 9 名传奇，含已实装 146 企业，严格 ≤ 9）
    [140,'兴登堡',                         ['dark','fire'],       'ironblood', 5, [98,108,90,126,95,88],   null, null, 140,'slow',        288],
    [141,'埃吉尔',                         ['dragon','water'],    'ironblood', 5, [114,104,112,110,98,68], null, null, 141,'slow',        290],
    [142,'信浓',                           ['psychic','flying'],  'sakura',    5, [110,88,92,128,110,76],  null, null, 142,'slow',        290],
    [143,'武藏',                           ['electric','steel'],  'sakura',    5, [106,120,104,114,92,70], null, null, 143,'slow',        292],
    [144,'约克城II',                       ['flying','fairy'],    'eagle',     5, [92,92,86,134,102,99],   null, null, 144,'slow',        292],
    [145,'狮',                             ['steel','fire'],      'royal',     5, [112,122,110,104,92,68], null, null, 145,'slow',        294],
    [146,'企业',                           ['fire','flying'],     'eagle',     5, [90,100,85,125,85,95],   null, null, 146,'slow',        295],
    [147,'乌尔里希·冯·胡滕',               ['dark','steel'],      'ironblood', 5, [104,126,104,100,90,82], null, null, 147,'slow',        294],
    [148,'苏维埃同盟',                     ['ice','steel'],       'northern',  5, [116,118,112,112,96,61], null, null, 148,'slow',        300],
    [149,'观察者·零',                      ['psychic','water'],   'law',       6, [116,96,104,142,122,100],null, null, 149,'slow',        310],
    [150,'空想',                           ['dragon','fire'],     'law',       6, [110,126,96,138,100,110],null, null, 150,'slow',        310]
  ];

  const EXTRA = [];

  function makeBalancedStats(rarity, idSeed, types) {
    const bstByR = { 1: 270, 2: 395, 3: 460, 4: 515, 5: 600, 6: 660 };
    const target = bstByR[rarity] || 420;
    const w = [1.0, 1.0, 0.95, 1.0, 0.95, 1.0];
    if (types.indexOf('steel') >= 0 || types.indexOf('rock') >= 0) { w[0] += 0.14; w[2] += 0.22; w[5] -= 0.18; }
    if (types.indexOf('flying') >= 0 || types.indexOf('electric') >= 0) { w[5] += 0.24; w[3] += 0.10; w[2] -= 0.12; }
    if (types.indexOf('fire') >= 0 || types.indexOf('dragon') >= 0) { w[1] += 0.14; w[3] += 0.16; }
    if (types.indexOf('psychic') >= 0 || types.indexOf('fairy') >= 0) { w[3] += 0.22; w[4] += 0.16; w[1] -= 0.18; }
    if (types.indexOf('fighting') >= 0 || types.indexOf('dark') >= 0) { w[1] += 0.22; w[5] += 0.12; w[3] -= 0.14; }
    if (types.indexOf('ice') >= 0 || types.indexOf('water') >= 0) { w[0] += 0.10; w[4] += 0.12; }
    if (types.indexOf('grass') >= 0 || types.indexOf('poison') >= 0) { w[0] += 0.10; w[3] += 0.08; w[4] += 0.08; }
    for (let i = 0; i < 6; i++) w[i] = Math.max(0.55, w[i] + (((idSeed * 17 + i * 31) % 19) - 9) * 0.014);
    const sum = w.reduce(function (a, b) { return a + b; }, 0);
    const arr = w.map(function (v) { return Math.max(35, Math.round((v / sum) * target)); });
    let diff = target - arr.reduce(function (a, b) { return a + b; }, 0);
    while (diff !== 0) {
      let bestIdx = 0;
      for (let i = 1; i < 6; i++) {
        if (diff > 0 ? arr[i] > arr[bestIdx] : (arr[i] > 35 && arr[i] > arr[bestIdx])) bestIdx = i;
      }
      if (diff > 0) { arr[bestIdx]++; diff--; }
      else {
        if (arr[bestIdx] <= 35) break;
        arr[bestIdx]--; diff++;
      }
    }
    return arr;
  }

  const RAW_ALL = CORE.slice();
  EXTRA.forEach(function (f, idx) {
    if (!f) return;
    const id = 30 + idx, rar = f[3];
    const bs = makeBalancedStats(rar, id, f[1]);
    const growth = rar >= 5 ? 'slow' : (rar === 1 ? 'fast' : 'medium_fast');
    const baseExp = rar >= 5 ? 260 : (rar === 4 ? 195 : (rar === 3 ? 145 : (rar === 2 ? 98 : 62)));
    RAW_ALL.push([id, f[0], f[1], f[2], rar, bs, null, null, id, growth, baseExp]);
  });
  RAW_ALL.push([9001, '远神', ['fairy'], 'otherworld', 6, [110,110,110,110,110,110], null, null, 9001, 'slow', 306]);
  RAW_ALL.push([9002, '伊蕾娜', ['dark','psychic'], 'otherworld', 5, [100,100,100,100,100,100], null, null, 9002, 'slow', 296]);
  RAW_ALL.sort(function (a, b) { return a[0] - b[0]; });

  Astral.SPECIES_BASE_EXP = {};
  Astral.MONSTER_DB = RAW_ALL.map(function (r) {
    const bs = r[5];
    const bst = bs[0] + bs[1] + bs[2] + bs[3] + bs[4] + bs[5];
    let roleLabel = '均衡型';
    if (bs[1] - bs[3] >= 18) roleLabel = '物理爆发';
    else if (bs[3] - bs[1] >= 18) roleLabel = '特殊输出';
    else if (bs[1] >= 85 && bs[3] >= 85) roleLabel = '双刀通才';
    if (bs[2] >= 105 && bs[2] > bs[4] + 18) roleLabel += '·护甲';
    else if (bs[4] >= 105 && bs[4] > bs[2] + 18) roleLabel += '·抗性';
    Astral.SPECIES_BASE_EXP[r[0]] = r[10] || 120;
    return {
      id: r[0],
      world: r[0] >= 9000 ? 'otherworld' : 'w01_azure',
      name: r[1],
      types: r[2],
      paletteKey: r[3], // 仅用于未替换立绘时的星辉徽章配色
      rarity: r[4],
      bst: bst,
      roleLabel: roleLabel,
      baseHp: bs[0], baseAtk: bs[1], baseDef: bs[2], baseSpA: bs[3], baseSpD: bs[4], baseSpd: bs[5],
      evolveReq: r[6], evolveTo: r[7], familyId: r[8],
      growthRate: r[9] || 'medium_fast',
      baseExp: r[10] || 120,
      learnset: buildLearnset(r[2], bs[1], bs[3], CUSTOM_LS[r[0]])
    };
  });

  Astral.SPECIES_MAP = {};
  Astral.MONSTER_DB.forEach(function (m) { Astral.SPECIES_MAP[m.id] = m; });
  Astral.getSpecies = function (id) { return Astral.SPECIES_MAP[id] || Astral.MONSTER_DB[0]; };
  Astral.getFamilyChain = function (familyId) {
    return Astral.MONSTER_DB.filter(function (m) { return m.familyId === familyId; });
  };

  // ==========================================================================
  // 世界 (World) → 地域 (Region) → 区域 (Zone) 三层地图体系
  // W-01 苍蓝星海 · 12 座地域（每座地域含 3 个不同生态区域 + 独立镇灵使试炼前置）
  // ==========================================================================
  Astral.CHAPTERS = [
    {
      id: 'ch1', num: '01', worldId: 'w01_azure',
      badgeName: '皇冠结晶', regionName: '皇家近海 · 斯卡帕湾', subTitle: '皇家近海 · 斯卡帕湾',
      crystalIcon: 'art/icons/ico_crystal_1.png', theme: 'azure_harbor',
      mapX: 105, mapY: 330, links: ['ch2'],
      recLv: 'Lv.4-20', rewardMin: 1800, rewardMax: 2600, unlockReq: null,
      trialPrereq: { minSteps: 4, minZones: 1 },
      zones: [
        { id: 'ch1_z0', name: '港区外海航道', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch1_z0.jpg', minLv: 3, maxLv: 6, minStepsToAdvance: 4,
          ecologyDesc: '风平浪静的近港航道，常见初航与轻巡型少女。',
          spawns: [{id:13,weight:24},{id:25,weight:22},{id:27,weight:22},{id:45,weight:16},{id:48,weight:16}] },
        { id: 'ch1_z1', name: '斯卡帕礁石湾', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch1_z1.jpg', minLv: 7, maxLv: 11, minStepsToAdvance: 5,
          ecologyDesc: '暗礁环绕的潮汐海湾，可见巡逻型与蜕变后的皇家少女。',
          spawns: [{id:13,weight:12},{id:25,weight:12},{id:27,weight:12},{id:14,weight:10},{id:26,weight:10},{id:28,weight:10},{id:45,weight:12},{id:48,weight:12},{id:66,weight:10}] },
        { id: 'ch1_z2', name: '皇家近海防线', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch1_z2.jpg', minLv: 11, maxLv: 15, minStepsToAdvance: 6,
          ecologyDesc: '皇家精锐守备的外海哨线，出没蜕变进阶与稀有核心舰娘。',
          spawns: [{id:14,weight:12},{id:26,weight:12},{id:28,weight:10},{id:15,weight:8},{id:46,weight:10},{id:49,weight:10},{id:66,weight:10},{id:84,weight:9},{id:87,weight:9},{id:114,weight:10}] }
      ],
      trialBoss: {
        name: '镇灵使 · 天狼星', roleLabel: '地域镇灵使',
        typeTheme: 'steel', typeThemeLabel: '钢系',
        quote: '我骄傲的主人，请检阅天狼星与皇家女仆编队的迎击吧！', paletteKey: 'royal',
        waves: [{ name: '镇灵使 · 天狼星', quote: '我骄傲的主人，请检阅天狼星与皇家女仆编队的迎击吧！', team: [{id:25,lv:17},{id:114,lv:20}] }]
      }
    },
    {
      id: 'ch2', num: '02', worldId: 'w01_azure',
      badgeName: '星耀结晶', regionName: '白鹰西岸 · 圣地亚哥港', subTitle: '白鹰西岸 · 圣地亚哥港',
      crystalIcon: 'art/icons/ico_crystal_2.png', theme: 'azure_sunset',
      mapX: 215, mapY: 225, links: ['ch3'],
      recLv: 'Lv.12-26', rewardMin: 2800, rewardMax: 4200, unlockReq: 'ch1',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch2_z0', name: '西岸灯塔海峡', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch2_z0.jpg', minLv: 12, maxLv: 16, minStepsToAdvance: 4,
          ecologyDesc: '余晖映照的灯塔航道，白鹰初始与改造少女频繁往来。',
          spawns: [{id:16,weight:9},{id:19,weight:9},{id:21,weight:9},{id:23,weight:9},{id:17,weight:8},{id:20,weight:8},{id:22,weight:8},{id:24,weight:8},{id:33,weight:8},{id:36,weight:8},{id:39,weight:8},{id:42,weight:8}] },
        { id: 'ch2_z1', name: '金门防空外环', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch2_z1.jpg', minLv: 16, maxLv: 20, minStepsToAdvance: 5,
          ecologyDesc: '雷达阵列林立的开阔海湾，活跃着蜕变防空与支援型少女。',
          spawns: [{id:17,weight:7},{id:20,weight:7},{id:22,weight:7},{id:24,weight:7},{id:34,weight:9},{id:37,weight:9},{id:40,weight:9},{id:43,weight:9},{id:69,weight:9},{id:72,weight:9},{id:75,weight:9},{id:78,weight:9}] },
        { id: 'ch2_z2', name: '星耀演习靶场', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch2_z2.jpg', minLv: 19, maxLv: 23, minStepsToAdvance: 6,
          ecologyDesc: '火力测试核心海域，聚集着蜕变主力与高星白鹰少女。',
          spawns: [{id:18,weight:8},{id:34,weight:7},{id:37,weight:7},{id:40,weight:7},{id:43,weight:7},{id:69,weight:8},{id:72,weight:8},{id:75,weight:8},{id:78,weight:8},{id:120,weight:9},{id:126,weight:9},{id:1,weight:4},{id:70,weight:5},{id:73,weight:5}] }
      ],
      trialBoss: {
        name: '镇灵使 · 布莱默顿', roleLabel: '地域镇灵使',
        typeTheme: 'fighting', typeThemeLabel: '格斗系',
        quote: '烦恼咨询暂缓，先来一场痛快的火力演习吧！', paletteKey: 'eagle',
        waves: [{ name: '镇灵使 · 布莱默顿', quote: '烦恼咨询暂缓，先来一场痛快的火力演习吧！', team: [{id:75,lv:23},{id:120,lv:26}] }]
      }
    },
    {
      id: 'ch3', num: '03', worldId: 'w01_azure',
      badgeName: '樱刃结晶', regionName: '重樱群岛 · 樱花神域', subTitle: '重樱群岛 · 樱花神域',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 320, links: ['ch4', 'sp_sakura_abyss'],
      recLv: 'Lv.18-32', rewardMin: 4500, rewardMax: 6800, unlockReq: 'ch2',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch3_z0', name: '落樱海湾参道', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_ch3_z0.jpg', minLv: 18, maxLv: 22, minStepsToAdvance: 4,
          ecologyDesc: '花瓣飘落的海面参道，常见雷击、巫女及其改造少女。',
          spawns: [{id:29,weight:8},{id:30,weight:10},{id:51,weight:10},{id:54,weight:10},{id:57,weight:10},{id:52,weight:11},{id:55,weight:11},{id:58,weight:10},{id:90,weight:10},{id:93,weight:10}] },
        { id: 'ch3_z1', name: '绯月神社群礁', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_ch3_z1.jpg', minLv: 22, maxLv: 26, minStepsToAdvance: 5,
          ecologyDesc: '朱红鸟居林立的幽静群礁，栖息着重樱主力与蜕变少女。',
          spawns: [{id:52,weight:8},{id:55,weight:8},{id:58,weight:8},{id:90,weight:8},{id:93,weight:8},{id:117,weight:11},{id:123,weight:11},{id:128,weight:11},{id:7,weight:7},{id:91,weight:10},{id:94,weight:10}] },
        { id: 'ch3_z2', name: '重樱试刀神域', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_ch3_z2.jpg', minLv: 26, maxLv: 30, minStepsToAdvance: 6,
          ecologyDesc: '灵脉涌动的神域内圈，可遇高阶蜕变与稀有重樱核心少女。',
          spawns: [{id:117,weight:9},{id:123,weight:9},{id:128,weight:9},{id:8,weight:8},{id:53,weight:9},{id:56,weight:9},{id:59,weight:9},{id:91,weight:9},{id:94,weight:9},{id:118,weight:10},{id:124,weight:10}] }
      ],
      trialBoss: {
        name: '镇灵使 · 尾张 & 爱宕', roleLabel: '地域镇灵使',
        typeTheme: 'fire', typeThemeLabel: '火系',
        quote: '别太紧张呀，重樱的姐姐们会好好陪你过招的！', paletteKey: 'sakura',
        waves: [{ name: '镇灵使 · 尾张 & 爱宕', quote: '别太紧张呀，重樱的姐姐们会好好陪你过招的！', team: [{id:52,lv:28},{id:124,lv:30},{id:128,lv:32}] }]
      }
    },
    {
      id: 'ch4', num: '04', worldId: 'w01_azure',
      badgeName: '深渊结晶', regionName: '铁血北海 · 潜艇狼群基地', subTitle: '铁血北海 · 潜艇狼群基地',
      crystalIcon: 'art/icons/ico_crystal_4.png', theme: 'iron_storm',
      mapX: 435, mapY: 165, links: ['ch5'],
      recLv: 'Lv.25-38', rewardMin: 6800, rewardMax: 10000, unlockReq: 'ch3',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch4_z0', name: '北海迷雾航线', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', bg: 'art/bg/zones/bg_ch4_z0.jpg', minLv: 25, maxLv: 29, minStepsToAdvance: 4,
          ecologyDesc: '雷云压境的铁灰航线，常遇铁血与外海巡逻警戒队。',
          spawns: [{id:31,weight:8},{id:32,weight:10},{id:60,weight:11},{id:61,weight:12},{id:96,weight:12},{id:110,weight:12},{id:81,weight:12},{id:84,weight:12},{id:87,weight:11}] },
        { id: 'ch4_z1', name: '铁幕浮标封锁带', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', bg: 'art/bg/zones/bg_ch4_z1.jpg', minLv: 29, maxLv: 33, minStepsToAdvance: 5,
          ecologyDesc: '钢缆与声呐交错的暴雨海域，巡航着蜕变重巡与主力少女。',
          spawns: [{id:61,weight:7},{id:96,weight:8},{id:110,weight:8},{id:81,weight:8},{id:132,weight:9},{id:10,weight:9},{id:4,weight:8},{id:67,weight:9},{id:82,weight:8},{id:85,weight:8},{id:88,weight:9},{id:97,weight:9}] },
        { id: 'ch4_z2', name: '狼群潜航核心', tier: 2, tierLabel: '核心区域', theme: 'iron_storm', bg: 'art/bg/zones/bg_ch4_z2.jpg', minLv: 33, maxLv: 37, minStepsToAdvance: 6,
          ecologyDesc: '潜艇母坞深处的幽暗航道，聚集高星蜕变终态少女。',
          spawns: [{id:11,weight:12},{id:5,weight:12},{id:97,weight:12},{id:98,weight:13},{id:111,weight:14},{id:115,weight:13},{id:47,weight:12},{id:50,weight:12}] }
      ],
      trialBoss: {
        name: '镇灵使 · 铁血梦魇防线', roleLabel: '地域镇灵使',
        typeTheme: 'ghost', typeThemeLabel: '幽灵系',
        quote: '在深海幽影与梦魇炮火面前，展示你的器量吧！', paletteKey: 'ironblood',
        waves: [{ name: '镇灵使 · 铁血梦魇防线', quote: '在深海幽影与梦魇炮火面前，展示你的器量吧！', team: [{id:30,lv:34},{id:87,lv:35},{id:110,lv:36},{id:111,lv:38}] }]
      }
    },
    {
      id: 'ch5', num: '05', worldId: 'w01_azure',
      badgeName: '帝国结晶', regionName: '撒丁地中海 · 罗马斗兽场', subTitle: '撒丁地中海 · 罗马斗兽场',
      crystalIcon: 'art/icons/ico_crystal_5.png', theme: 'azure_sunset',
      mapX: 555, mapY: 295, links: ['ch6'],
      recLv: 'Lv.32-45', rewardMin: 9500, rewardMax: 14000, unlockReq: 'ch4',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch5_z0', name: '地中海阳光航道', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch5_z0.jpg', minLv: 32, maxLv: 37, minStepsToAdvance: 4,
          ecologyDesc: '晴朗蔚蓝的内海航线，聚集撒丁先锋与多阵营蜕变少女。',
          spawns: [{id:62,weight:12},{id:63,weight:14},{id:112,weight:12},{id:130,weight:12},{id:120,weight:10},{id:126,weight:10},{id:35,weight:8},{id:38,weight:8},{id:41,weight:7},{id:44,weight:7}] },
        { id: 'ch5_z1', name: '罗马荣光水道', tier: 1, tierLabel: '深层区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch5_z1.jpg', minLv: 36, maxLv: 41, minStepsToAdvance: 5,
          ecologyDesc: '大理石拱桥倒映金光的古水道，巡弋着高阶改造少女。',
          spawns: [{id:63,weight:12},{id:112,weight:12},{id:130,weight:10},{id:2,weight:9},{id:70,weight:9},{id:73,weight:9},{id:76,weight:9},{id:79,weight:10},{id:113,weight:10},{id:121,weight:10}] },
        { id: 'ch5_z2', name: '斗兽场外环海湾', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch5_z2.jpg', minLv: 40, maxLv: 44, minStepsToAdvance: 6,
          ecologyDesc: '荣耀号角回响的中心环湾，史诗终态精锐少女云集。',
          spawns: [{id:113,weight:12},{id:131,weight:14},{id:71,weight:12},{id:74,weight:12},{id:77,weight:12},{id:80,weight:13},{id:122,weight:13},{id:127,weight:12}] }
      ],
      trialBoss: {
        name: '镇灵使 · 波拉', roleLabel: '地域镇灵使',
        typeTheme: 'water', typeThemeLabel: '水系',
        quote: '请见证撒丁帝国最华丽的海湾共鸣！', paletteKey: 'sardegna',
        waves: [{ name: '镇灵使 · 波拉', quote: '请见证撒丁帝国最华丽的海湾共鸣！', team: [{id:63,lv:40},{id:73,lv:41},{id:79,lv:42},{id:113,lv:43},{id:131,lv:45}] }]
      }
    },
    {
      id: 'ch6', num: '06', worldId: 'w01_azure',
      badgeName: '圣焰结晶', regionName: '自由鸢尾 · 圣米歇尔山', subTitle: '自由鸢尾 · 圣米歇尔山',
      crystalIcon: 'art/icons/ico_crystal_6.png', theme: 'azure_sunset',
      mapX: 660, mapY: 185, links: ['ch7'],
      recLv: 'Lv.39-50', rewardMin: 13500, rewardMax: 20000, unlockReq: 'ch5',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch6_z0', name: '圣海朝圣长桥', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch6_z0.jpg', minLv: 39, maxLv: 43, minStepsToAdvance: 4,
          ecologyDesc: '潮汐托起的朝圣古道，可见持旗守卫与誓约鸢尾少女。',
          spawns: [{id:64,weight:6},{id:99,weight:14},{id:134,weight:16},{id:136,weight:16},{id:65,weight:24},{id:100,weight:24}] },
        { id: 'ch6_z1', name: '圣焰祈愿阶梯', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch6_z1.jpg', minLv: 43, maxLv: 47, minStepsToAdvance: 5,
          ecologyDesc: '圣灯点缀的近山海域，栖息着光焰誓约与皇家精锐。',
          spawns: [{id:99,weight:4},{id:134,weight:5},{id:136,weight:5},{id:65,weight:12},{id:100,weight:13},{id:101,weight:13},{id:68,weight:12},{id:83,weight:12},{id:86,weight:12},{id:89,weight:12}] },
        { id: 'ch6_z2', name: '修道院星光内湾', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_ch6_z2.jpg', minLv: 46, maxLv: 50, minStepsToAdvance: 6,
          ecologyDesc: '钟声涤荡的圣地核心，出没高阶圣骑士与终态主力。',
          spawns: [{id:101,weight:17},{id:135,weight:18},{id:137,weight:18},{id:6,weight:15},{id:115,weight:16},{id:116,weight:16}] }
      ],
      trialBoss: {
        name: '镇灵使 · 阿尔萨斯', roleLabel: '地域镇灵使',
        typeTheme: 'fairy', typeThemeLabel: '妖精系',
        quote: '圣迹辉光降临，请接受自由鸢尾的虔诚考验吧！', paletteKey: 'iris',
        waves: [{ name: '镇灵使 · 阿尔萨斯', quote: '圣迹辉光降临，请接受自由鸢尾的虔诚考验吧！', team: [{id:65,lv:45},{id:68,lv:46},{id:100,lv:47},{id:101,lv:48},{id:136,lv:49},{id:137,lv:50}] }]
      }
    },
    {
      id: 'ch7', num: '07', worldId: 'w01_azure',
      badgeName: '坚冰结晶', regionName: '北方联合 · 极地冰原', subTitle: '北方联合 · 极地冰原',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 775, mapY: 120, links: ['ch8', 'sp_polar_fortress'],
      recLv: 'Lv.45-55', rewardMin: 18500, rewardMax: 27000, unlockReq: 'ch6',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch7_z0', name: '碎冰北洋航道', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_ch7_z0.jpg', minLv: 45, maxLv: 49, minStepsToAdvance: 4,
          ecologyDesc: '极光下的漂浮浮冰海，常遇北联与精锐巡逻少女。',
          spawns: [{id:102,weight:15},{id:138,weight:16},{id:132,weight:15},{id:103,weight:18},{id:133,weight:18},{id:98,weight:18}] },
        { id: 'ch7_z1', name: '极光冰裂峡谷', tier: 1, tierLabel: '深层区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_ch7_z1.jpg', minLv: 49, maxLv: 52, minStepsToAdvance: 5,
          ecologyDesc: '寒雾弥漫的巨冰裂谷，游弋着高能电磁与冰系终态少女。',
          spawns: [{id:103,weight:14},{id:104,weight:18},{id:139,weight:18},{id:12,weight:16},{id:111,weight:17},{id:133,weight:17}] },
        { id: 'ch7_z2', name: '霜锋极冠内海', tier: 2, tierLabel: '核心区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_ch7_z2.jpg', minLv: 52, maxLv: 55, minStepsToAdvance: 6,
          ecologyDesc: '万年坚冰封锁的核心极海，偶有传奇主力踏冰现身。',
          spawns: [{id:104,weight:20},{id:139,weight:20},{id:137,weight:20},{id:135,weight:18},{id:141,weight:11},{id:147,weight:11}] }
      ],
      trialBoss: {
        name: '镇灵使 · 纳希莫夫海军上将', roleLabel: '地域镇灵使',
        typeTheme: 'electric', typeThemeLabel: '电系',
        quote: '北境极光的聚光灯已就绪——数据演算完毕，出击！', paletteKey: 'northern',
        waves: [{ name: '镇灵使 · 纳希莫夫海军上将', quote: '北境极光的聚光灯已就绪——数据演算完毕，出击！', team: [{id:102,lv:50},{id:103,lv:51},{id:98,lv:52},{id:104,lv:53},{id:138,lv:54},{id:139,lv:55}] }]
      }
    },
    {
      id: 'ch8', num: '08', worldId: 'w01_azure',
      badgeName: '磐石结晶', regionName: '东煌海域 · 龙门港', subTitle: '东煌海域 · 龙门港',
      crystalIcon: 'art/icons/ico_crystal_8.png', theme: 'sakura_isle',
      mapX: 740, mapY: 335, links: ['ch_horizon'],
      recLv: 'Lv.52-61', rewardMin: 24000, rewardMax: 35000, unlockReq: 'ch7',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch8_z0', name: '东煌云雾群岛', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', bg: 'art/bg/zones/bg_ch8_z0.jpg', minLv: 51, maxLv: 55, minStepsToAdvance: 4,
          ecologyDesc: '晨雾缭绕的青峰岛链，东煌守卫与重樱少女于此值守。',
          spawns: [{id:105,weight:14},{id:108,weight:14},{id:106,weight:19},{id:109,weight:19},{id:118,weight:17},{id:121,weight:17}] },
        { id: 'ch8_z1', name: '磐石关隘海门', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_ch8_z1.jpg', minLv: 54, maxLv: 58, minStepsToAdvance: 5,
          ecologyDesc: '赤红灯影映照的古海门，活跃着东煌誓约与高星少女。',
          spawns: [{id:106,weight:15},{id:107,weight:18},{id:109,weight:17},{id:124,weight:16},{id:125,weight:17},{id:129,weight:17}] },
        { id: 'ch8_z2', name: '龙门内港星礁', tier: 2, tierLabel: '核心区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_ch8_z2.jpg', minLv: 57, maxLv: 61, minStepsToAdvance: 6,
          ecologyDesc: '龙脉汇流的内港核心，终态精锐与传奇狐裔在此现踪。',
          spawns: [{id:107,weight:16},{id:109,weight:15},{id:119,weight:15},{id:9,weight:15},{id:3,weight:15},{id:142,weight:12},{id:143,weight:12}] }
      ],
      trialBoss: {
        name: '镇灵使 · 逸仙', roleLabel: '地域镇灵使',
        typeTheme: 'rock', typeThemeLabel: '岩石系',
        quote: '山海同心，其利断金。请赐教！', paletteKey: 'dragon',
        waves: [{ name: '镇灵使 · 逸仙', quote: '山海同心，其利断金。请赐教！', team: [{id:52,lv:55},{id:112,lv:56},{id:123,lv:57},{id:106,lv:58},{id:113,lv:59},{id:107,lv:60}] }]
      }
    },
    {
      id: 'ch_horizon', num: '✦', worldId: 'w01_azure', noCrystal: true, isHorizon: true,
      badgeName: '遥远地平线', regionName: '星海终途 · 遥远地平线', subTitle: '终途航道 · 劲敌试炼',
      crystalIcon: 'art/icons/ico_stargate.png', theme: 'azure_sunset',
      mapX: 808, mapY: 252, links: ['ch9'],
      recLv: 'Lv.62-75', rewardMin: 32000, rewardMax: 46000, unlockReq: 'ch8',
      trialPrereq: { minSteps: 50, minZones: 1 },
      zones: [
        { id: 'ch_hz_z0', name: '地平线前哨航道', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', bg: 'art/bg/zones/bg_ch_hz_z0.jpg', minLv: 61, maxLv: 66, minStepsToAdvance: 6,
          ecologyDesc: '夕照倾洒的终途前哨海道，终态御三家与精锐少女云集。',
          spawns: [{id:3,weight:12},{id:6,weight:12},{id:9,weight:12},{id:12,weight:12},{id:127,weight:13},{id:129,weight:13},{id:131,weight:13},{id:133,weight:13}] },
        { id: 'ch_hz_z1', name: '星辉断崖海峡', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', bg: 'art/bg/zones/bg_ch_hz_z1.jpg', minLv: 65, maxLv: 70, minStepsToAdvance: 7,
          ecologyDesc: '雷光与星屑交织的险峻海峡，高阶精锐与传奇少女频频巡航。',
          spawns: [{id:116,weight:10},{id:119,weight:10},{id:122,weight:10},{id:125,weight:10},{id:135,weight:10},{id:137,weight:10},{id:139,weight:10},{id:140,weight:10},{id:141,weight:10},{id:142,weight:10}] },
        { id: 'ch_hz_z2', name: '苍穹尽头试炼道', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_ch_hz_z2.jpg', minLv: 69, maxLv: 74, minStepsToAdvance: 8,
          ecologyDesc: '通往冠位殿堂前的最后航道，传奇少女现身于星雾尽头。',
          spawns: [{id:116,weight:10},{id:119,weight:10},{id:125,weight:10},{id:137,weight:10},{id:140,weight:12},{id:143,weight:12},{id:144,weight:12},{id:145,weight:12},{id:146,weight:12}] }
      ],
      trialBoss: {
        name: '劲敌契约师 · 绯夜', roleLabel: '守关劲敌', isContractor: true, gender: 'female',
        portrait: 'art/icons/contractor_rival.png',
        quote: '跨越八大海域抵达地平线尽头……但在踏入冠位殿堂之前，先击败我再说吧！', paletteKey: 'law',
        waves: [{
          name: '劲敌契约师 · 绯夜', roleTag: '守关劲敌', isContractor: true, isMaster: true,
          portrait: 'art/icons/contractor_rival.png',
          quote: '跨越八大海域抵达地平线尽头……但在踏入冠位殿堂之前，先击败我再说吧！',
          team: [{id:116,lv:70},{id:141,lv:72},{id:143,lv:73},{id:146,lv:75}]
        }]
      }
    },
    {
      id: 'ch9', num: '👑', worldId: 'w01_azure',
      badgeName: '冠位通行证', regionName: '星穹竞技场 · 总司令部', subTitle: '五殿15连战 · 四天王与冠军',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 918, mapY: 184, links: ['ch_end_sea'], isCrown: true, isGauntlet: true,
      recLv: 'Lv.70-100', rewardMin: 60000, rewardMax: 90000, unlockReq: 'ch_horizon',
      trialPrereq: { minSteps: 0, minZones: 0 },
      zones: [],
      gauntletHalls: [
        { stageIdx: 0, hallName: '第一殿 · 苍穹星翼殿', masterName: '四天王 · 瑟琳娜', roleTag: '四天王', typeTheme: 'flying', typeThemeLabel: '飞行系', aceId: 144, aceName: '约克城II', aceLv: 75, unlockCap: 82, retainerCount: 2, healAfter: true, bg: 'art/bg/zones/bg_ch9_h0.jpg' },
        { stageIdx: 1, hallName: '第二殿 · 绯狮王庭殿', masterName: '四天王 · 维多利亚', roleTag: '四天王', typeTheme: 'fire', typeThemeLabel: '火系', aceId: 145, aceName: '狮', aceLv: 82, unlockCap: 88, retainerCount: 2, healAfter: true, bg: 'art/bg/zones/bg_ch9_h1.jpg' },
        { stageIdx: 2, hallName: '第三殿 · 紫电天守殿', masterName: '四天王 · 紫苑', roleTag: '四天王', typeTheme: 'electric', typeThemeLabel: '电系', aceId: 143, aceName: '武藏', aceLv: 88, unlockCap: 94, retainerCount: 2, healAfter: true, bg: 'art/bg/zones/bg_ch9_h2.jpg' },
        { stageIdx: 3, hallName: '第四殿 · 铁穹暗曜殿', masterName: '四天王 · 赫尔薇格', roleTag: '四天王', typeTheme: 'dark', typeThemeLabel: '恶系', aceId: 147, aceName: '乌尔里希·冯·胡滕', aceLv: 94, unlockCap: 100, retainerCount: 2, healAfter: true, bg: 'art/bg/zones/bg_ch9_h3.jpg' },
        { stageIdx: 4, hallName: '最终殿 · 极霜冠位王座', masterName: '星穹冠军 · 阿纳斯塔西娅', roleTag: '星穹冠军', typeTheme: null, typeThemeLabel: '无属性倾向', aceId: 148, aceName: '苏维埃同盟', aceLv: 100, unlockCap: null, retainerCount: 2, healAfter: false, bg: 'art/bg/zones/bg_ch9_h4.jpg' }
      ],
      trialBoss: {
        name: '四天王 & 星穹冠军', roleLabel: '五殿15连战', isContractor: true, gender: 'female',
        portrait: 'art/icons/contractor_rival.png',
        quote: '跨越五重星穹殿堂，证明你配得上冠位之名！', paletteKey: 'eagle',
        waves: [
          // 第一殿 · 苍穹星翼殿（瑟琳娜 · 飞行系 · 约克城II Lv.75）
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿侍从 · 艾米莉', quote: '请先通过第一殿的外围星翼防线。', team: [{id:49,lv:67},{id:67,lv:68},{id:70,lv:68},{id:91,lv:69}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿首席 · 妮可', quote: '击败我，瑟琳娜大人便在殿后等你！', team: [{id:50,lv:68},{id:68,lv:69},{id:83,lv:69},{id:92,lv:70}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 144, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 瑟琳娜', quote: '以苍穹星翼之名，见证「约克城II」的破晓之光吧！', team: [{id:6,lv:71},{id:68,lv:72},{id:71,lv:73},{id:92,lv:73},{id:146,lv:74},{id:144,lv:75}] },
          // 第二殿 · 绯狮王庭殿（维多利亚 · 火系 · 狮 Lv.82）
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭侍从 · 黛西', quote: '王庭的礼节，从接下首轮绯炎齐射开始。', team: [{id:35,lv:73},{id:44,lv:74},{id:53,lv:74},{id:101,lv:75}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭首席 · 碧翠丝', quote: '不错！维多利亚大人的王座就在前方。', team: [{id:56,lv:74},{id:118,lv:75},{id:121,lv:75},{id:135,lv:76}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 145, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 维多利亚', quote: '皇家绯狮的怒吼即将席卷全场——「狮」，出阵！', team: [{id:3,lv:77},{id:101,lv:78},{id:119,lv:79},{id:125,lv:80},{id:140,lv:81},{id:145,lv:82}] },
          // 第三殿 · 紫电天守殿（紫苑 · 电系 · 武藏 Lv.88）
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守侍从 · 枫', quote: '踏入天守阁，便听听雷鸣的前奏吧。', team: [{id:38,lv:79},{id:41,lv:80},{id:79,lv:80},{id:97,lv:81}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守首席 · 凛音', quote: '心眼如镜，迎接紫电天守的最终门扉。', team: [{id:80,lv:80},{id:98,lv:81},{id:104,lv:81},{id:127,lv:82}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 143, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 紫苑', quote: '天雷已然蓄满——让「武藏」的堇色兔狙击为你加冕吧！', team: [{id:9,lv:83},{id:80,lv:84},{id:98,lv:85},{id:104,lv:86},{id:139,lv:87},{id:143,lv:88}] },
          // 第四殿 · 铁穹暗曜殿（赫尔薇格 · 恶系 · 乌尔里希·冯·胡滕 Lv.94）
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜侍从 · 芙蕾雅', quote: '暗曜的秩序不会因你的到来而动摇。', team: [{id:47,lv:85},{id:83,lv:86},{id:89,lv:86},{id:95,lv:87}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜首席 · 瓦尔基里', quote: '很好，去见识赫尔薇格大人的漆黑意志吧！', team: [{id:111,lv:86},{id:116,lv:87},{id:129,lv:87},{id:133,lv:88}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 147, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 赫尔薇格', quote: '无畏的挑战者啊，迎战我与「乌尔里希·冯·胡滕」的暗曜裁决！', team: [{id:89,lv:89},{id:111,lv:90},{id:116,lv:91},{id:129,lv:92},{id:140,lv:93},{id:147,lv:94}] },
          // 最终殿 · 极霜冠位王座（阿纳斯塔西娅 · 无属性倾向 · 唯一 Lv.100 压轴 苏维埃同盟）
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位近卫 · 娜塔莎', quote: '这里是极霜王座外廊，不许再向前半步。', team: [{id:74,lv:90},{id:77,lv:91},{id:107,lv:91},{id:122,lv:92}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位首席 · 斯维特兰娜', quote: '去吧，阿纳斯塔西娅陛下已在极霜王座等候多时！', team: [{id:12,lv:91},{id:131,lv:92},{id:133,lv:92},{id:137,lv:93}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 2, roleTag: '星穹冠军', isContractor: true, isMaster: true, isChampion: true, aceId: 148, portrait: 'art/icons/contractor_rival.png', name: '星穹冠军 · 阿纳斯塔西娅', quote: '终于站到我面前了，契约师。以「苏维埃同盟」与星穹冠军之名，全力一战！', team: [{id:137,lv:94},{id:141,lv:95},{id:142,lv:96},{id:146,lv:97},{id:143,lv:98},{id:148,lv:100}] }
        ]
      }
    },
    {
      id: 'ch_end_sea', num: '∞', worldId: 'w01_azure', noCrystal: true, isEndgame: true,
      badgeName: '终焉之海', regionName: '星海尽境 · 终焉之海', subTitle: '后冠位海域 · 传奇栖息地',
      crystalIcon: 'art/icons/ico_stargate.png', theme: 'mirror_sanctum',
      mapX: 918, mapY: 296, links: ['sp_mirror_sanctum'],
      recLv: 'Lv.78-96', rewardMin: 48000, rewardMax: 72000, unlockReq: 'ch9',
      trialPrereq: { minSteps: 8, minZones: 2 },
      zones: [
        { id: 'ch_es_z0', name: '终焉外洋 · 记忆残响', tier: 0, tierLabel: '初始区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_sp_ms_z0.jpg', minLv: 78, maxLv: 84, minStepsToAdvance: 5,
          ecologyDesc: '倒映过往星海航迹的终焉外洋，驻守着高阶终态与传奇共鸣少女。',
          spawns: [{id:125,weight:16},{id:135,weight:16},{id:137,weight:16},{id:140,weight:17},{id:141,weight:17},{id:142,weight:18}] },
        { id: 'ch_es_z1', name: '星渊裂隙 · 绯蓝潮汐', tier: 1, tierLabel: '深层区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_sp_ms_z1.jpg', minLv: 84, maxLv: 90, minStepsToAdvance: 6,
          ecologyDesc: '绯蓝星潮翻涌的深渊裂隙，现身苍蓝星海的顶级传说少女。',
          spawns: [{id:143,weight:17},{id:144,weight:17},{id:145,weight:17},{id:146,weight:17},{id:147,weight:16},{id:148,weight:16}] },
        { id: 'ch_es_z2', name: '镜门前渊 · 终幕星礁', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', bg: 'art/bg/zones/bg_sp_ms_z2.jpg', minLv: 90, maxLv: 96, minStepsToAdvance: 7,
          ecologyDesc: '直面奇点镜门的最后海域，汇聚着苍蓝星海最强大的传说少女们。',
          spawns: [{id:142,weight:14},{id:143,weight:14},{id:144,weight:14},{id:145,weight:14},{id:146,weight:14},{id:147,weight:15},{id:148,weight:15}] }
      ],
      trialBoss: {
        name: '终焉守望者 · 赛琳', roleLabel: '终焉守望试炼', isContractor: true, gender: 'female',
        portrait: 'art/icons/contractor_rival.png',
        quote: '已登临冠位之巅的契约师……跨越终焉之海的最后考验，便能亲手推开「奇点 · 镜面圣域」的法则之门！', paletteKey: 'law',
        waves: [{
          name: '终焉守望者 · 赛琳', roleTag: '终焉守望者', isContractor: true, isMaster: true,
          portrait: 'art/icons/contractor_rival.png',
          quote: '已登临冠位之巅的契约师……跨越终焉之海的最后考验，便能亲手推开「奇点 · 镜面圣域」的法则之门！',
          team: [{id:142,lv:92},{id:144,lv:94},{id:145,lv:95},{id:146,lv:96},{id:147,lv:97},{id:148,lv:98}]
        }]
      }
    },
    // 三大秘境地域
    {
      id: 'sp_sakura_abyss', num: '✿', worldId: 'w01_azure',
      badgeName: '风暴樱域', regionName: '秘境地域 · 风暴樱域', subTitle: '秘境海域 · 高阶稀有',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 420, links: [], isDungeon: true,
      recLv: 'Lv.43-54', rewardMin: 20000, rewardMax: 30000, unlockReq: 'ch5',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'sp_sk_z0', name: '暮樱风暴带', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_sp_sk_z0.jpg', minLv: 43, maxLv: 47, minStepsToAdvance: 4,
          ecologyDesc: '被落樱风暴包围的外围海域，出没重樱誓约终态少女。',
          spawns: [{id:53,weight:20},{id:56,weight:20},{id:59,weight:20},{id:92,weight:20},{id:95,weight:20}] },
        { id: 'sp_sk_z1', name: '幽樱神殿回廊', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', bg: 'art/bg/zones/bg_sp_sk_z1.jpg', minLv: 47, maxLv: 51, minStepsToAdvance: 5,
          ecologyDesc: '沉寂已久的秘境神殿，重樱高阶主力与传奇狐裔在此现踪。',
          spawns: [{id:118,weight:18},{id:119,weight:18},{id:124,weight:18},{id:125,weight:18},{id:129,weight:16},{id:142,weight:12}] },
        { id: 'sp_sk_z2', name: '风暴之眼祭坛', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', bg: 'art/bg/zones/bg_sp_sk_z2.jpg', minLv: 50, maxLv: 54, minStepsToAdvance: 6,
          ecologyDesc: '静谧风眼中的古老祭坛，聚集重樱终态与传奇主力。',
          spawns: [{id:9,weight:20},{id:119,weight:22},{id:125,weight:20},{id:142,weight:19},{id:143,weight:19}] }
      ],
      trialBoss: {
        name: '秘境镇灵使 · 大凤 & 信浓', roleLabel: '秘境镇灵使',
        quote: '敢踏入风暴樱域的人，便接受这漫天绮愿之火与银月梦境吧！', paletteKey: 'sakura',
        waves: [{ name: '秘境镇灵使 · 大凤 & 信浓', quote: '敢踏入风暴樱域的人，便接受这漫天绮愿之火与银月梦境吧！', team: [{id:119,lv:50},{id:143,lv:52},{id:142,lv:54}] }]
      }
    },
    {
      id: 'sp_polar_fortress', num: '❄', worldId: 'w01_azure',
      badgeName: '冰海要塞', regionName: '秘境地域 · 冰海要塞', subTitle: '秘境海域 · 极寒精英',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 645, mapY: 72, links: [], isDungeon: true,
      recLv: 'Lv.56-65', rewardMin: 28000, rewardMax: 42000, unlockReq: 'ch7',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'sp_pl_z0', name: '极光冰障区', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_sp_pl_z0.jpg', minLv: 55, maxLv: 59, minStepsToAdvance: 4,
          ecologyDesc: '折射着极光的厚重冰墙带，常见极寒终态与铁血主力。',
          spawns: [{id:104,weight:22},{id:111,weight:20},{id:116,weight:20},{id:127,weight:20},{id:133,weight:18}] },
        { id: 'sp_pl_z1', name: '永冻要塞外坞', tier: 1, tierLabel: '深层区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_sp_pl_z1.jpg', minLv: 58, maxLv: 62, minStepsToAdvance: 5,
          ecologyDesc: '沉睡于冰崖下的巨型钢坞，高阶精英与传奇少女盘踞于此。',
          spawns: [{id:139,weight:20},{id:12,weight:20},{id:140,weight:20},{id:141,weight:20},{id:145,weight:20}] },
        { id: 'sp_pl_z2', name: '零度核心冰殿', tier: 2, tierLabel: '核心区域', theme: 'polar_ice', bg: 'art/bg/zones/bg_sp_pl_z2.jpg', minLv: 61, maxLv: 65, minStepsToAdvance: 6,
          ecologyDesc: '极寒能量凝聚的核心冰殿，多位传奇少女驻守于此。',
          spawns: [{id:140,weight:24},{id:141,weight:24},{id:145,weight:16},{id:147,weight:18},{id:148,weight:18}] }
      ],
      trialBoss: {
        name: '秘境镇灵使 · 乌尔里希·冯·胡滕', roleLabel: '秘境镇灵使',
        quote: '冰海之下的铁穹要塞，岂容轻易撼动！', paletteKey: 'ironblood',
        waves: [{ name: '秘境镇灵使 · 乌尔里希·冯·胡滕', quote: '冰海之下的铁穹要塞，岂容轻易撼动！', team: [{id:140,lv:60},{id:141,lv:62},{id:147,lv:64}] }]
      }
    },
    {
      id: 'sp_mirror_sanctum', num: '◈', worldId: 'w01_azure',
      badgeName: '奇点 · 镜面圣域', regionName: '法则圣域 · 镜面圣域', subTitle: '主线Boss挑战 · 昼夜交替',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 918, mapY: 408, links: [], isDungeon: true, isSanctum: true, isSanctumRaid: true,
      recLv: 'Lv.100 · 全员讨伐', rewardMin: 68000, rewardMax: 110000, unlockReq: 'ch_end_sea',
      trialPrereq: { minSteps: 0, minZones: 0 },
      zones: [],
      trialBoss: {
        name: '法则少女 · 空想 / 观察者·零', roleLabel: '昼夜全员讨伐',
        quote: '白昼由「空想」坐镇，永夜由「观察者·零」降临。', paletteKey: 'law',
        waves: [{ name: '镜面圣域 · 昼夜法则', quote: '白昼由空想坐镇，永夜由观察者·零降临。', team: [{id:150,lv:100},{id:149,lv:100}] }]
      }
    }
  ];

  Astral.REGIONS = Astral.CHAPTERS;
  Astral.getChapterById = function (chId) {
    return Astral.CHAPTERS.find(function (c) { return c.id === chId; }) || Astral.CHAPTERS[0];
  };
  Astral.getRegionById = Astral.getChapterById;

  Astral.getMirrorSanctumBoss = function (dateObj) {
    const h = (dateObj || new Date()).getHours();
    const isDay = (h >= 8 && h < 20);
    if (isDay) {
      return {
        raidId: 'mirror_sanctum', sourceRegionId: 'sp_mirror_sanctum',
        period: 'day', speciesId: 150, bossSpeciesId: 150, level: 100, bossLv: 100, name: '空想',
        spaceName: '镜面圣域', worldLabel: 'W-01 镜面圣域',
        title: '镜面圣域 · 白昼法则 · 空想',
        curtainTitle: '白昼法则 · 空想 Lv.100',
        curtainEyebrow: 'MAIN RAID · MIRROR SANCTUM (08:00–20:00)',
        curtainQuote: '白昼法则降临于镜面圣域！哼哼，全员一起上也尽管放马过来吧！',
        slotLabel: '白昼时段（08:00–20:00）', nextLabel: '20:00 后切换为 观察者·零',
        otherSpeciesId: 149, otherName: '观察者·零', otherSlotLabel: '永夜时段（20:00–次日08:00）',
        bgKey: 'mirror_sanctum', icon: 'art/icons/ico_crystal_crown.png',
        aoeMoves: ['draco_meteor', 'heat_wave']
      };
    }
    return {
      raidId: 'mirror_sanctum', sourceRegionId: 'sp_mirror_sanctum',
      period: 'night', speciesId: 149, bossSpeciesId: 149, level: 100, bossLv: 100, name: '观察者·零',
      spaceName: '镜面圣域', worldLabel: 'W-01 镜面圣域',
      title: '镜面圣域 · 永夜法则 · 观察者·零',
      curtainTitle: '永夜法则 · 观察者·零 Lv.100',
      curtainEyebrow: 'MAIN RAID · MIRROR SANCTUM (20:00–08:00)',
      curtainQuote: '夜幕笼罩镜面圣域……让我观测你们全员羁绊所能抵达的终末吧。',
      slotLabel: '永夜时段（20:00–次日08:00）', nextLabel: '08:00 后切换为 空想',
      otherSpeciesId: 150, otherName: '空想', otherSlotLabel: '白昼时段（08:00–20:00）',
      bgKey: 'mirror_sanctum', icon: 'art/icons/ico_crystal_crown.png',
      aoeMoves: ['psystrike', 'surf']
    };
  };
})();
