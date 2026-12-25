// ============================================================================
// 《星海契约 · ASTRAL COVENANT》W-01 苍蓝星海数据库（150图鉴 + No.9001 远神）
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
    146: {
      normal: 'art/sprites/enterprise_idle.gif',
      shiny: 'art/sprites/enterprise_idle_shiny.gif',
      sheet: 'art/sprites/enterprise_sheet.png',
      shinySheet: 'art/sprites/enterprise_sheet_shiny.png',
      frameSize: 160, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 102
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
    }
  };

  // 512×512 全身高清透明大图注册表（点击信息卡或图鉴头像查看；闪光/无大图角色自动回退放大像素动态图）
  Astral.HD_PORTRAITS = {};
  for (let _pid = 4; _pid <= 65; _pid++) Astral.HD_PORTRAITS[_pid] = 'art/portraits/p_' + _pid + '.png';
  Astral.HD_PORTRAITS[146] = 'art/portraits/p_146.png';
  Astral.HD_PORTRAITS[9001] = 'art/portraits/p_9001.png';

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
    return Math.max(10, Astral.growthTotalExp(g, level + 1) - Astral.growthTotalExp(g, level));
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
      fairy:    preferPhy ? ['spirit_break','play_rough'] : ['disarm_voice','draining_kiss','dazzling_gleam','moonblast','starlight_nova']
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
    1:  [{lv:1,id:'ember'},{lv:1,id:'bullet_punch'},{lv:8,id:'quick_attack'},{lv:14,id:'flame_burst'},{lv:22,id:'flash_cannon'},{lv:32,id:'flamethrower'},{lv:42,id:'steel_beam'},{lv:52,id:'fire_blast'}],
    4:  [{lv:1,id:'aqua_jet'},{lv:1,id:'peck'},{lv:8,id:'water_pulse'},{lv:15,id:'aerial_ace'},{lv:24,id:'waterfall'},{lv:34,id:'acrobatics'},{lv:44,id:'brave_bird'},{lv:54,id:'hydro_pump'}],
    7:  [{lv:1,id:'spark'},{lv:1,id:'bite'},{lv:9,id:'sucker_punch'},{lv:16,id:'night_slash'},{lv:25,id:'wild_charge'},{lv:34,id:'knock_off'},{lv:45,id:'volt_tackle'},{lv:55,id:'dark_pulse'}],
    10: [{lv:1,id:'metal_claw'},{lv:1,id:'ember'},{lv:10,id:'mirror_shot'},{lv:18,id:'iron_head'},{lv:26,id:'flame_burst'},{lv:36,id:'flash_cannon'},{lv:46,id:'flamethrower'},{lv:56,id:'meteor_mash'}],
    146:[{lv:1,id:'ember'},{lv:1,id:'peck'},{lv:12,id:'flame_burst'},{lv:20,id:'air_slash'},{lv:30,id:'flamethrower'},{lv:40,id:'heat_wave'},{lv:50,id:'hurricane'},{lv:60,id:'fire_blast'}],
    123:[{lv:1,id:'air_cutter'},{lv:1,id:'disarm_voice'},{lv:16,id:'air_slash'},{lv:26,id:'dazzling_gleam'},{lv:38,id:'energy_ball'},{lv:48,id:'hurricane'},{lv:58,id:'moonblast'},{lv:68,id:'starlight_nova'}],
    134:[{lv:1,id:'metal_claw'},{lv:1,id:'ember'},{lv:16,id:'iron_head'},{lv:26,id:'flame_burst'},{lv:38,id:'flash_cannon'},{lv:48,id:'flamethrower'},{lv:58,id:'meteor_mash'},{lv:68,id:'fire_blast'}],
    66: [{lv:1,id:'thunder_shock'},{lv:1,id:'mirror_shot'},{lv:16,id:'discharge'},{lv:26,id:'iron_head'},{lv:38,id:'flash_cannon'},{lv:48,id:'thunderbolt'},{lv:58,id:'steel_beam'},{lv:68,id:'thunder'}],
    136:[{lv:1,id:'snarl'},{lv:1,id:'metal_claw'},{lv:16,id:'night_slash'},{lv:26,id:'iron_head'},{lv:38,id:'crunch'},{lv:48,id:'dark_pulse'},{lv:58,id:'fiery_wrath'},{lv:68,id:'meteor_mash'}],
    148:[{lv:1,id:'powder_snow'},{lv:1,id:'mirror_shot'},{lv:16,id:'aurora_beam'},{lv:26,id:'freeze_dry'},{lv:38,id:'flash_cannon'},{lv:48,id:'ice_beam'},{lv:58,id:'steel_beam'},{lv:68,id:'blizzard'}],
    149:[{lv:1,id:'confusion'},{lv:1,id:'water_pulse'},{lv:18,id:'psyshock'},{lv:28,id:'surf'},{lv:40,id:'psychic'},{lv:50,id:'hydro_pump'},{lv:60,id:'psystrike'},{lv:70,id:'starlight_nova'}],
    150:[{lv:1,id:'twister'},{lv:1,id:'ember'},{lv:18,id:'dragon_pulse'},{lv:28,id:'flamethrower'},{lv:40,id:'dragon_rush'},{lv:50,id:'fire_blast'},{lv:60,id:'draco_meteor'},{lv:70,id:'outrage'}],
    9001:[{lv:1,id:'disarm_voice'},{lv:1,id:'swift'},{lv:16,id:'draining_kiss'},{lv:26,id:'dazzling_gleam'},{lv:36,id:'play_rough'},{lv:46,id:'moonblast'},{lv:56,id:'psychic'},{lv:66,id:'starlight_nova'}]
  };
  CUSTOM_LS[2] = CUSTOM_LS[3] = CUSTOM_LS[1];
  CUSTOM_LS[5] = CUSTOM_LS[6] = CUSTOM_LS[4];
  CUSTOM_LS[8] = CUSTOM_LS[9] = CUSTOM_LS[7];
  CUSTOM_LS[11] = CUSTOM_LS[12] = CUSTOM_LS[10];

  // [id, name, types, factionKey(仅占位配色), rarity, [HP,Atk,Def,SpA,SpD,Spe], evoLv, evoTo, familyId, growth, baseExp]
  const CORE = [
    [1,  '拉菲',           ['fire','steel'],     'eagle',     4, [58,64,54,72,58,76],   16, 2,  1,  'medium_slow', 92],
    [2,  '拉菲·改造',      ['fire','steel'],     'eagle',     4, [72,78,68,92,72,94],   36, 3,  1,  'medium_slow', 158],
    [3,  '拉菲·誓约',      ['fire','steel'],     'eagle',     4, [88,92,82,118,90,112], null, null, 1,'medium_slow', 245],
    [4,  '标枪',           ['water','flying'],   'royal',     4, [56,66,52,58,60,88],   16, 5,  4,  'medium_slow', 92],
    [5,  '标枪·改造',      ['water','flying'],   'royal',     4, [70,84,64,74,72,106],  36, 6,  4,  'medium_slow', 158],
    [6,  '标枪·誓约',      ['water','flying'],   'royal',     4, [84,104,76,92,86,126], null, null, 4,'medium_slow', 245],
    [7,  '绫波',           ['electric','dark'],  'sakura',    4, [50,86,44,64,48,84],   16, 8,  7,  'medium_slow', 92],
    [8,  '绫波·改造',      ['electric','dark'],  'sakura',    4, [62,108,54,80,58,100], 36, 9,  7,  'medium_slow', 158],
    [9,  '绫波·誓约',      ['electric','dark'],  'sakura',    4, [76,132,66,98,70,118], null, null, 7,'medium_slow', 245],
    [10, 'Z23',            ['steel','fire'],     'ironblood', 4, [60,72,62,68,60,62],   16, 11, 10, 'medium_slow', 94],
    [11, 'Z23·改造',       ['steel','fire'],     'ironblood', 4, [76,90,78,86,74,76],   36, 12, 10, 'medium_slow', 160],
    [12, 'Z23·誓约',       ['steel','fire'],     'ironblood', 4, [90,110,94,106,88,92], null, null, 10,'medium_slow', 248],
    // N组实装（No.013 ~ No.032，9 家族进化链）
    [13, '小天鹅',             ['water','normal'],    'royal',     1, [54,48,46,56,56,60],    16, 14,   13, 'fast',        64],
    [14, '小天鹅·改造',        ['water','normal'],    'royal',     2, [68,60,58,74,72,82],    32, 15,   13, 'fast',        132],
    [15, '小天鹅·海滨的十字星',['water','fairy'],     'royal',     3, [84,72,72,96,90,96],    null, null, 13, 'fast',        198],
    [16, '内华达',             ['steel','fire'],      'eagle',     1, [68,62,64,54,44,34],    16, 17,   16, 'medium_fast', 68],
    [17, '内华达·改造',        ['steel','fire'],      'eagle',     2, [86,82,84,70,58,44],    32, 18,   16, 'medium_fast', 140],
    [18, '内华达·华贵的盛宴',  ['steel','fire'],      'eagle',     3, [104,102,100,88,72,52], null, null, 16, 'medium_fast', 206],
    [19, '卡辛',               ['normal','ground'],   'eagle',     1, [62,56,52,44,50,58],    20, 20,   19, 'fast',        64],
    [20, '卡辛·改造',          ['normal','ground'],   'eagle',     2, [88,82,76,62,72,82],    null, null, 19, 'fast',        152],
    [21, '唐斯',               ['fire','normal'],     'eagle',     1, [58,64,48,50,46,60],    20, 22,   21, 'fast',        64],
    [22, '唐斯·改造',          ['fire','normal'],     'eagle',     2, [80,92,68,72,66,86],    null, null, 21, 'fast',        152],
    [23, '突击者',             ['flying','fire'],     'eagle',     1, [52,50,42,72,54,60],    20, 24,   23, 'medium_fast', 70],
    [24, '突击者·改造',        ['flying','fire'],     'eagle',     2, [70,68,58,108,76,86],   null, null, 23, 'medium_fast', 158],
    [25, '利安得',             ['water','steel'],     'royal',     1, [58,52,54,62,58,48],    20, 26,   25, 'medium_fast', 68],
    [26, '利安得·改造',        ['water','steel'],     'royal',     2, [80,74,76,88,84,68],    null, null, 25, 'medium_fast', 156],
    [27, '狐提',               ['normal','flying'],   'royal',     1, [50,58,44,48,52,72],    20, 28,   27, 'fast',        64],
    [28, '狐提·改造',          ['normal','flying'],   'royal',     2, [68,84,62,68,74,104],   null, null, 27, 'fast',        150],
    [29, '不知火',             ['ghost','dark'],      'sakura',    1, [46,66,42,60,48,66],    20, 30,   29, 'fast',        66],
    [30, '不知火·改造',        ['ghost','dark'],      'sakura',    2, [64,96,58,86,68,94],    null, null, 29, 'fast',        156],
    [31, '卡尔斯鲁厄',         ['steel','electric'],  'ironblood', 1, [56,60,54,58,50,54],    20, 32,   31, 'medium_fast', 68],
    [32, '卡尔斯鲁厄·改造',    ['steel','electric'],  'ironblood', 2, [78,86,74,84,70,78],    null, null, 31, 'medium_fast', 156],
    // R组实装（No.033 ~ No.065，12 家族进化链）
    [33, '波特兰',             ['steel','fire'],      'eagle',     2, [62,56,64,58,52,52],    18, 34,   33, 'medium_fast', 88],
    [34, '波特兰·改造',        ['steel','fire'],      'eagle',     3, [78,72,82,74,66,64],    36, 35,   33, 'medium_fast', 156],
    [35, '波特兰·学院',        ['steel','fire'],      'eagle',     4, [94,88,98,92,80,78],    null, null, 33, 'medium_fast', 220],
    [36, '长岛',               ['ghost','flying'],    'eagle',     2, [54,48,46,66,58,64],    18, 37,   36, 'fast',        86],
    [37, '长岛·改造',          ['ghost','flying'],    'eagle',     3, [68,60,58,86,74,84],    36, 38,   36, 'fast',        154],
    [38, '长岛·干物三连！',    ['ghost','electric'],  'eagle',     4, [84,72,70,108,90,102],  null, null, 36, 'fast',        218],
    [39, '哈曼',               ['electric','normal'], 'eagle',     2, [52,62,48,54,54,72],    18, 40,   39, 'fast',        86],
    [40, '哈曼·改造',          ['electric','normal'], 'eagle',     3, [66,80,62,70,68,94],    36, 41,   39, 'fast',        154],
    [41, '哈曼·盛夏',          ['electric','water'],  'eagle',     4, [80,98,74,88,82,114],   null, null, 39, 'fast',        218],
    [42, '火奴鲁鲁',           ['fire','water'],      'eagle',     2, [60,64,54,68,52,58],    18, 43,   42, 'medium_fast', 88],
    [43, '火奴鲁鲁·盛夏',      ['fire','water'],      'eagle',     3, [76,82,68,88,66,74],    36, 44,   42, 'medium_fast', 156],
    [44, '火奴鲁鲁·祭典',      ['fire','fairy'],      'eagle',     4, [92,98,82,110,82,88],   null, null, 42, 'medium_fast', 220],
    [45, '阿贾克斯',           ['dark','psychic'],    'royal',     2, [54,62,50,68,56,64],    18, 46,   45, 'medium_fast', 88],
    [46, '阿贾克斯·改造',      ['dark','psychic'],    'royal',     3, [68,80,64,88,72,82],    36, 47,   45, 'medium_fast', 156],
    [47, '阿贾克斯·晚宴',      ['dark','fairy'],      'royal',     4, [84,96,76,110,88,98],   null, null, 45, 'medium_fast', 222],
    [48, '命运女神',           ['fairy','flying'],    'royal',     2, [56,48,50,64,66,64],    18, 49,   48, 'fast',        86],
    [49, '命运女神·改造',      ['fairy','flying'],    'royal',     3, [72,62,64,84,84,82],    36, 50,   48, 'fast',        154],
    [50, '命运女神·晴空',      ['fairy','flying'],    'royal',     4, [88,74,78,104,104,98],  null, null, 48, 'fast',        218],
    [51, '山城',               ['fire','rock'],       'sakura',    2, [66,68,66,58,48,40],    18, 52,   51, 'medium_fast', 90],
    [52, '山城·改造',          ['fire','rock'],       'sakura',    3, [84,88,84,74,62,52],    36, 53,   51, 'medium_fast', 158],
    [53, '山城·誓约',          ['fire','fairy'],      'sakura',    4, [102,108,102,92,76,66], null, null, 51, 'medium_fast', 226],
    [54, '扶桑',               ['fire','psychic'],    'sakura',    2, [64,64,64,64,54,40],    18, 55,   54, 'medium_fast', 90],
    [55, '扶桑·改造',          ['fire','psychic'],    'sakura',    3, [82,82,82,84,70,52],    36, 56,   54, 'medium_fast', 158],
    [56, '扶桑·春装',          ['fire','grass'],      'sakura',    4, [98,100,98,106,86,66],  null, null, 54, 'medium_fast', 226],
    [57, '祥凤',               ['flying','fairy'],    'sakura',    2, [54,46,48,70,60,64],    18, 58,   57, 'medium_fast', 88],
    [58, '祥凤·改造',          ['flying','fairy'],    'sakura',    3, [70,58,62,92,78,82],    36, 59,   57, 'medium_fast', 156],
    [59, '祥凤·魔女',          ['ghost','fairy'],     'sakura',    4, [84,72,74,114,96,98],   null, null, 57, 'medium_fast', 222],
    [60, '莱比锡',             ['poison','steel'],    'ironblood', 2, [56,56,54,68,60,62],    24, 61,   60, 'medium_fast', 90],
    [61, '莱比锡·改造',        ['poison','steel'],    'ironblood', 3, [76,78,74,94,82,84],    null, null, 60, 'medium_fast', 164],
    [62, '特伦托',             ['grass','rock'],      'sardegna',  2, [64,66,64,58,54,54],    24, 63,   62, 'medium_fast', 92],
    [63, '特伦托·盛夏',        ['grass','water'],     'sardegna',  3, [86,90,86,78,72,74],    null, null, 62, 'medium_fast', 166],
    [64, '福尔班',             ['fairy','water'],     'iris',      2, [56,64,50,62,56,74],    24, 65,   64, 'fast',        90],
    [65, '福尔班·誓约',        ['fairy','steel'],     'iris',      4, [78,88,70,92,82,102],   null, null, 64, 'fast',        216],
    // 迁移的原核心镇灵使 / 传说角色（保持原数值，无损衔接全部地域与关卡）
    [77, '圣地亚哥',           ['electric','flying'], 'eagle',     4, [78,74,76,106,96,102],  null, null, 77, 'medium_fast', 200],
    [79, '爱宕',               ['fire','dark'],       'sakura',    4, [86,102,76,98,82,88],   null, null, 79, 'medium_fast', 198],
    [80, '赤城',               ['fire','flying'],     'sakura',    5, [86,88,78,124,90,108],  null, null, 80, 'slow',        265],
    [81, '加贺',               ['ice','flying'],      'sakura',    5, [86,92,82,120,90,104],  null, null, 81, 'slow',        265],
    [82, '伊丽莎白女王',       ['steel','fairy'],     'royal',     4, [96,82,92,104,98,64],   null, null, 82, 'slow',        210],
    [93, '胡德',               ['steel','water'],     'royal',     5, [108,92,90,116,104,80], null, null, 93, 'slow',        260],
    [97, 'U-47',               ['water','dark'],      'ironblood', 4, [74,116,66,78,70,104],  null, null, 97, 'medium_fast', 205],
    [99, '新泽西',             ['dragon','electric'], 'eagle',     5, [106,112,96,126,96,94], null, null, 99, 'slow',        280],
    [106,'俾斯麦',             ['steel','dark'],      'ironblood', 5, [112,118,108,98,96,74], null, null, 106,'slow',        272],
    [108,'高雄',               ['dark','steel'],      'sakura',    4, [82,114,82,78,72,94],   null, null, 108,'medium_fast', 198],
    [109,'维托里奥·维内托',    ['steel','rock'],      'sardegna',  4, [102,104,104,88,88,68], null, null, 109,'slow',        215],
    [120,'黎塞留',             ['fire','fairy'],      'iris',      4, [92,86,86,118,98,84],   null, null, 120,'slow',        220],
    [121,'厌战',               ['steel','fighting'],  'royal',     5, [104,122,106,96,94,78], null, null, 121,'slow',        260],
    [122,'光辉',               ['fairy','flying'],    'royal',     4, [94,68,84,112,108,64],  null, null, 122,'medium_fast', 195],
    [133,'长门',               ['psychic','steel'],   'sakura',    5, [106,98,100,124,102,70],null, null, 133,'slow',        260],
    [135,'信浓',               ['psychic','flying'],  'sakura',    5, [110,88,92,126,110,74], null, null, 135,'slow',        260],
    [85, '苏维埃罗西亚',       ['ice','steel'],       'northern',  4, [106,100,106,90,94,58], null, null, 85, 'slow',        220],
    [98, '逸仙',               ['water','rock'],      'dragon',    4, [104,64,118,86,118,52], null, null, 98, 'medium_fast', 205],
    [111,'宁海',               ['fighting','water'],  'dragon',    3, [82,86,84,68,78,66],    null, null, 111,'medium_fast', 148],
    [147,'平海',               ['fighting','steel'],  'dragon',    3, [80,90,82,66,74,68],    null, null, 147,'medium_fast', 148],
    [146,'企业',               ['fire','flying'],     'eagle',     5, [90,100,85,125,85,95],  null, null, 146,'slow',        295],
    [123,'约克城Ⅱ',           ['flying','fairy'],    'eagle',     5, [92,92,86,134,102,99],  null, null, 123,'slow',        290],
    [134,'狮',                 ['steel','fire'],      'royal',     5, [112,122,110,104,92,68],null,null, 134,'slow',        292],
    [136,'胡腾',               ['dark','steel'],      'ironblood', 5, [104,126,104,100,90,82],null,null, 136,'slow',        292],
    [148,'苏维埃萨尤斯',       ['ice','steel'],       'northern',  5, [116,118,112,112,96,61],null,null, 148,'slow',        300],
    [149,'观察者·零',          ['psychic','water'],   'law',       6, [116,96,104,142,122,100],null,null, 149,'slow',        310],
    [150,'花园',               ['dragon','fire'],     'law',       6, [110,126,96,138,100,110],null,null, 150,'slow',        310]
  ];

  const EXTRA = [
    null, null, null,
    null, null, null,
    null, null, null,
    null, null, null,
    null, null, null,
    null, null,
    null, null, null,
    null, null, null,
    null, null, null,
    null, null, null,
    null, null, null,
    null, null,
    null, null, ['武藏',['electric','steel'],'sakura',5],
    ['翔鹤',['flying','water'],'sakura',4], ['瑞鹤',['flying','fire'],'sakura',4], ['夕立',['fire','fighting'],'sakura',3],
    ['雪风',['fairy','water'],'sakura',4], ['时雨',['water','dark'],'sakura',3], ['大凤',['fire','ghost'],'sakura',4],
    ['天城',['grass','psychic'],'sakura',4], ['三笠',['rock','steel'],'sakura',4], ['吾妻',['dragon','steel'],'sakura',4],
    ['岛风',['electric','normal'],'sakura',4], null, ['龙凤',['dragon','flying'],'sakura',3],
    null, null, null,
    null,
    ['欧根亲王',['steel','ice'],'ironblood',4], ['提尔比茨',['ice','dark'],'ironblood',4], null,
    ['腓特烈大帝',['dragon','dark'],'ironblood',5], ['埃吉尔',['dragon','water'],'ironblood',5], ['奥古斯特',['dragon','flying'],'ironblood',5],
    ['希佩尔',['fire','steel'],'ironblood',3], ['沙恩霍斯特',['rock','steel'],'ironblood',3], ['格奈森瑙',['ghost','steel'],'ironblood',3],
    ['齐柏林伯爵',['dark','flying'],'ironblood',4], null, ['Z46',['ice','steel'],'ironblood',3],
    ['U-81',['water','poison'],'ironblood',3], ['U-96',['dark','water'],'ironblood',3], null,
    null, null,
    ['利托里奥',['fire','grass'],'sardegna',4], ['扎拉',['ground','steel'],'sardegna',3], ['波拉',['ground','water'],'sardegna',3],
    ['阿奎拉',['flying','fairy'],'sardegna',4], ['朱利奥·凯撒',['rock','normal'],'sardegna',3], ['帝国',['steel','flying'],'sardegna',4],
    null, ['阿布鲁齐',['fighting','steel'],'sardegna',3], null,
    null, ['庞培',['fire','rock'],'sardegna',3], null,
    ['让·巴尔',['dark','fire'],'iris',4], ['圣女贞德',['fairy','fire'],'iris',4], ['加斯科涅',['steel','psychic'],'iris',4],
    ['香槟',['psychic','fairy'],'iris',4], ['阿尔及利亚',['fire','rock'],'iris',3], ['恶毒',['dark','normal'],'iris',3],
    ['凯旋',['flying','fairy'],'iris',3], ['敦刻尔克',['rock','fairy'],'iris',3], null,
    null, null, null,
    ['塔什干',['ice','fairy'],'northern',4], ['恰巴耶夫',['ice','psychic'],'northern',3], ['基洛夫',['ice','steel'],'northern',3],
    ['伏尔加',['ice','flying'],'northern',4], ['阿芙乐尔',['ice','fire'],'northern',3], ['苏维埃白俄罗斯',['ice','rock'],'northern',4],
    ['喀琅施塔得',['ice','dark'],'northern',5], ['甘古特',['ice','fighting'],'northern',3], ['水星纪念',['ice','electric'],'northern',2],
    null, null, null,
    null,
    ['鞍山',['dragon','fire'],'dragon',3], ['抚顺',['fire','bug'],'dragon',2], ['长春',['dragon','steel'],'dragon',3],
    ['太原',['grass','dragon'],'dragon',2], ['应瑞',['fairy','grass'],'dragon',3], ['肇和',['fire','fairy'],'dragon',3],
    ['哈尔滨',['dragon','water'],'dragon',4], ['镇海',['psychic','water'],'dragon',3], ['海天',['grass','psychic'],'dragon',3],
    null, null, null
  ];

  function makeBalancedStats(rarity, idSeed, types) {
    const bstByR = { 1: 315, 2: 390, 3: 465, 4: 530, 5: 600, 6: 660 };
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
    return w.map(function (v) { return Math.max(35, Math.round((v / sum) * target)); });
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
      world: r[0] === 9001 ? 'otherworld' : 'w01_azure',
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
      recLv: 'Lv.6-16', rewardMin: 1800, rewardMax: 2600, unlockReq: null,
      trialPrereq: { minSteps: 4, minZones: 1 },
      zones: [
        { id: 'ch1_z0', name: '港区外海航道', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', minLv: 4, maxLv: 9, minStepsToAdvance: 4,
          ecologyDesc: '风平浪静的近港航道，常见初航与轻巡型少女。',
          spawns: [{id:13,weight:24},{id:27,weight:22},{id:25,weight:20},{id:45,weight:17},{id:48,weight:17}] },
        { id: 'ch1_z1', name: '斯卡帕礁石湾', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', minLv: 8, maxLv: 13, minStepsToAdvance: 5,
          ecologyDesc: '暗礁环绕的潮汐海湾，常有巡逻与侦察型少女出没。',
          spawns: [{id:21,weight:22},{id:13,weight:20},{id:25,weight:20},{id:45,weight:19},{id:48,weight:19}] },
        { id: 'ch1_z2', name: '皇家近海防线', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', minLv: 11, maxLv: 15, minStepsToAdvance: 6,
          ecologyDesc: '皇家精锐守备的外海哨线，出没稀有护卫与核心舰娘。',
          spawns: [{id:14,weight:20},{id:26,weight:18},{id:46,weight:18},{id:49,weight:18},{id:82,weight:26}] }
      ],
      trialBoss: {
        name: '镇灵使 · 伊丽莎白女王', roleLabel: '地域镇灵使',
        quote: '本王镇守的皇家近海，岂是新人能轻易跨越的！', paletteKey: 'royal',
        waves: [{ name: '镇灵使 · 伊丽莎白女王', quote: '本王镇守的皇家近海，岂是新人能轻易跨越的！', team: [{id:45,lv:12},{id:82,lv:15}] }]
      }
    },
    {
      id: 'ch2', num: '02', worldId: 'w01_azure',
      badgeName: '星耀结晶', regionName: '白鹰西岸 · 圣地亚哥港', subTitle: '白鹰西岸 · 圣地亚哥港',
      crystalIcon: 'art/icons/ico_crystal_2.png', theme: 'azure_sunset',
      mapX: 215, mapY: 225, links: ['ch3'],
      recLv: 'Lv.14-23', rewardMin: 2800, rewardMax: 4200, unlockReq: 'ch1',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch2_z0', name: '西岸灯塔海峡', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', minLv: 12, maxLv: 17, minStepsToAdvance: 4,
          ecologyDesc: '余晖映照的灯塔航道，白鹰轻型编队频繁往来。',
          spawns: [{id:16,weight:18},{id:33,weight:22},{id:36,weight:20},{id:39,weight:20},{id:42,weight:20}] },
        { id: 'ch2_z1', name: '金门防空外环', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', minLv: 15, maxLv: 20, minStepsToAdvance: 5,
          ecologyDesc: '雷达阵列林立的开阔海湾，活跃着防空与支援型少女。',
          spawns: [{id:20,weight:18},{id:34,weight:22},{id:37,weight:20},{id:40,weight:20},{id:43,weight:20}] },
        { id: 'ch2_z2', name: '星耀演习靶场', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', minLv: 18, maxLv: 22, minStepsToAdvance: 6,
          ecologyDesc: '火力测试核心海域，聚集着高星白鹰主力少女。',
          spawns: [{id:17,weight:20},{id:15,weight:16},{id:34,weight:20},{id:43,weight:18},{id:77,weight:26}] }
      ],
      trialBoss: {
        name: '镇灵使 · 圣地亚哥', roleLabel: '地域镇灵使',
        quote: 'No.1 的防空弹幕舞台即将开演，接招吧！', paletteKey: 'eagle',
        waves: [{ name: '镇灵使 · 圣地亚哥', quote: 'No.1 的防空弹幕舞台即将开演，接招吧！', team: [{id:34,lv:19},{id:77,lv:22}] }]
      }
    },
    {
      id: 'ch3', num: '03', worldId: 'w01_azure',
      badgeName: '樱刃结晶', regionName: '重樱群岛 · 樱花神域', subTitle: '重樱群岛 · 樱花神域',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 320, links: ['ch4', 'sp_sakura_abyss'],
      recLv: 'Lv.20-29', rewardMin: 4500, rewardMax: 6800, unlockReq: 'ch2',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch3_z0', name: '落樱海湾参道', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', minLv: 18, maxLv: 23, minStepsToAdvance: 4,
          ecologyDesc: '花瓣飘落的海面参道，常见迅捷的雷击与巫女型少女。',
          spawns: [{id:29,weight:24},{id:51,weight:26},{id:54,weight:25},{id:57,weight:25}] },
        { id: 'ch3_z1', name: '绯月神社群礁', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', minLv: 21, maxLv: 26, minStepsToAdvance: 5,
          ecologyDesc: '朱红鸟居林立的幽静群礁，栖息着古风重樱少女。',
          spawns: [{id:30,weight:22},{id:52,weight:26},{id:55,weight:26},{id:58,weight:26}] },
        { id: 'ch3_z2', name: '重樱试刀神域', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 24, maxLv: 28, minStepsToAdvance: 6,
          ecologyDesc: '灵脉涌动的神域内圈，可遇稀有双刃护卫少女。',
          spawns: [{id:70,weight:24},{id:108,weight:26},{id:79,weight:26},{id:74,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵使 · 高雄 & 爱宕', roleLabel: '地域镇灵使',
        quote: '重樱之刃从不犹豫，接下我们的连携斩击！', paletteKey: 'sakura',
        waves: [{ name: '镇灵使 · 高雄 & 爱宕', quote: '重樱之刃从不犹豫，接下我们的连携斩击！', team: [{id:108,lv:26},{id:79,lv:28}] }]
      }
    },
    {
      id: 'ch4', num: '04', worldId: 'w01_azure',
      badgeName: '深渊结晶', regionName: '铁血北海 · 潜艇狼群基地', subTitle: '铁血北海 · 潜艇狼群基地',
      crystalIcon: 'art/icons/ico_crystal_4.png', theme: 'iron_storm',
      mapX: 435, mapY: 165, links: ['ch5'],
      recLv: 'Lv.26-36', rewardMin: 6800, rewardMax: 10000, unlockReq: 'ch3',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'ch4_z0', name: '北海迷雾航线', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', minLv: 24, maxLv: 30, minStepsToAdvance: 4,
          ecologyDesc: '雷云压境的铁灰航线，常遇铁血驱逐与轻巡警戒队。',
          spawns: [{id:10,weight:20},{id:31,weight:24},{id:32,weight:22},{id:60,weight:34}] },
        { id: 'ch4_z1', name: '铁幕浮标封锁带', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 28, maxLv: 33, minStepsToAdvance: 5,
          ecologyDesc: '钢缆与声呐交错的暴雨海域，巡航着装甲重巡少女。',
          spawns: [{id:18,weight:20},{id:61,weight:28},{id:89,weight:26},{id:94,weight:26}] },
        { id: 'ch4_z2', name: '狼群潜航核心', tier: 2, tierLabel: '核心区域', theme: 'iron_storm', minLv: 31, maxLv: 35, minStepsToAdvance: 6,
          ecologyDesc: '潜艇母坞深处的幽暗航道，出没水下奇袭精英少女。',
          spawns: [{id:96,weight:28},{id:97,weight:24},{id:90,weight:24},{id:91,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵使 · U-47', roleLabel: '地域镇灵使',
        quote: '狼群已锁定你的航迹，能看破水下的奇袭吗？', paletteKey: 'ironblood',
        waves: [{ name: '镇灵使 · U-47', quote: '狼群已锁定你的航迹，能看破水下的奇袭吗？', team: [{id:95,lv:32},{id:96,lv:33},{id:97,lv:35}] }]
      }
    },
    {
      id: 'ch5', num: '05', worldId: 'w01_azure',
      badgeName: '帝国结晶', regionName: '撒丁地中海 · 罗马斗兽场', subTitle: '撒丁地中海 · 罗马斗兽场',
      crystalIcon: 'art/icons/ico_crystal_5.png', theme: 'azure_sunset',
      mapX: 555, mapY: 295, links: ['ch6'],
      recLv: 'Lv.33-42', rewardMin: 9500, rewardMax: 14000, unlockReq: 'ch4',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch5_z0', name: '地中海阳光航道', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', minLv: 31, maxLv: 37, minStepsToAdvance: 4,
          ecologyDesc: '晴朗蔚蓝的内海航线，聚集撒丁先锋轻巡与重巡少女。',
          spawns: [{id:62,weight:30},{id:63,weight:22},{id:104,weight:24},{id:107,weight:24}] },
        { id: 'ch5_z1', name: '罗马荣光水道', tier: 1, tierLabel: '深层区域', theme: 'azure_sunset', minLv: 35, maxLv: 40, minStepsToAdvance: 5,
          ecologyDesc: '大理石拱桥倒映金光的古水道，巡弋着优雅重炮少女。',
          spawns: [{id:101,weight:24},{id:100,weight:26},{id:102,weight:26},{id:103,weight:24}] },
        { id: 'ch5_z2', name: '斗兽场外环海湾', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', minLv: 38, maxLv: 42, minStepsToAdvance: 6,
          ecologyDesc: '荣耀号角回响的中心环湾，稀有帝国战列少女云集。',
          spawns: [{id:107,weight:26},{id:110,weight:24},{id:109,weight:26},{id:105,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵使 · 维托里奥·维内托', roleLabel: '地域镇灵使',
        quote: '请见证帝国最华丽的阵列共鸣！', paletteKey: 'sardegna',
        waves: [{ name: '镇灵使 · 维托里奥·维内托', quote: '请见证帝国最华丽的阵列共鸣！', team: [{id:101,lv:39},{id:103,lv:40},{id:109,lv:42}] }]
      }
    },
    {
      id: 'ch6', num: '06', worldId: 'w01_azure',
      badgeName: '圣焰结晶', regionName: '自由鸢尾 · 圣米歇尔山', subTitle: '自由鸢尾 · 圣米歇尔山',
      crystalIcon: 'art/icons/ico_crystal_6.png', theme: 'azure_sunset',
      mapX: 660, mapY: 185, links: ['ch7'],
      recLv: 'Lv.39-48', rewardMin: 13500, rewardMax: 20000, unlockReq: 'ch5',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch6_z0', name: '圣海朝圣长桥', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', minLv: 37, maxLv: 43, minStepsToAdvance: 4,
          ecologyDesc: '潮汐托起的朝圣古道，可见持旗守卫的鸢尾少女。',
          spawns: [{id:64,weight:30},{id:65,weight:22},{id:118,weight:24},{id:119,weight:24}] },
        { id: 'ch6_z1', name: '圣焰祈愿阶梯', tier: 1, tierLabel: '深层区域', theme: 'azure_harbor', minLv: 41, maxLv: 46, minStepsToAdvance: 5,
          ecologyDesc: '圣灯点缀的近山海域，栖息着光焰与治愈系少女。',
          spawns: [{id:119,weight:24},{id:112,weight:26},{id:113,weight:26},{id:116,weight:24}] },
        { id: 'ch6_z2', name: '修道院星光内湾', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 44, maxLv: 48, minStepsToAdvance: 6,
          ecologyDesc: '钟声涤荡的圣地核心，出没高阶圣骑士型少女。',
          spawns: [{id:118,weight:26},{id:117,weight:26},{id:120,weight:24},{id:114,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵使 · 黎塞留', roleLabel: '地域镇灵使',
        quote: '圣焰将净化一切迷惘，展现你的信念吧！', paletteKey: 'iris',
        waves: [{ name: '镇灵使 · 黎塞留', quote: '圣焰将净化一切迷惘，展现你的信念吧！', team: [{id:113,lv:45},{id:116,lv:46},{id:120,lv:48}] }]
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
        { id: 'ch7_z0', name: '碎冰北洋航道', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', minLv: 43, maxLv: 49, minStepsToAdvance: 4,
          ecologyDesc: '极光下的漂浮浮冰海，常遇耐寒北联巡逻少女。',
          spawns: [{id:132,weight:26},{id:131,weight:26},{id:128,weight:24},{id:129,weight:24}] },
        { id: 'ch7_z1', name: '极光冰裂峡谷', tier: 1, tierLabel: '深层区域', theme: 'polar_ice', minLv: 47, maxLv: 52, minStepsToAdvance: 5,
          ecologyDesc: '寒雾弥漫的巨冰裂谷，游弋着重火力冰系少女。',
          spawns: [{id:128,weight:24},{id:124,weight:26},{id:125,weight:26},{id:126,weight:24}] },
        { id: 'ch7_z2', name: '霜锋极冠内海', tier: 2, tierLabel: '核心区域', theme: 'polar_ice', minLv: 50, maxLv: 54, minStepsToAdvance: 6,
          ecologyDesc: '万年坚冰封锁的核心极海，栖息北联精英主力。',
          spawns: [{id:128,weight:26},{id:131,weight:26},{id:85,weight:24},{id:130,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵使 · 苏维埃罗西亚', roleLabel: '地域镇灵使',
        quote: '北境的寒风不会停息，稳住你的阵脚！', paletteKey: 'northern',
        waves: [{ name: '镇灵使 · 苏维埃罗西亚', quote: '北境的寒风不会停息，稳住你的阵脚！', team: [{id:124,lv:51},{id:126,lv:52},{id:85,lv:54}] }]
      }
    },
    {
      id: 'ch8', num: '08', worldId: 'w01_azure',
      badgeName: '磐石结晶', regionName: '东煌海域 · 龙门港', subTitle: '东煌海域 · 龙门港',
      crystalIcon: 'art/icons/ico_crystal_8.png', theme: 'sakura_isle',
      mapX: 740, mapY: 335, links: ['ch_horizon'],
      recLv: 'Lv.51-60', rewardMin: 24000, rewardMax: 35000, unlockReq: 'ch7',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'ch8_z0', name: '东煌云雾群岛', tier: 0, tierLabel: '初始区域', theme: 'azure_harbor', minLv: 49, maxLv: 55, minStepsToAdvance: 4,
          ecologyDesc: '晨雾缭绕的青峰岛链，东煌守卫少女于此值守。',
          spawns: [{id:138,weight:26},{id:140,weight:26},{id:145,weight:24},{id:141,weight:24}] },
        { id: 'ch8_z1', name: '磐石关隘海门', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', minLv: 53, maxLv: 58, minStepsToAdvance: 5,
          ecologyDesc: '赤红灯影映照的古海门，活跃着东煌阵法少女。',
          spawns: [{id:145,weight:24},{id:137,weight:26},{id:139,weight:26},{id:141,weight:24}] },
        { id: 'ch8_z2', name: '龙门内港星礁', tier: 2, tierLabel: '核心区域', theme: 'sakura_isle', minLv: 56, maxLv: 60, minStepsToAdvance: 6,
          ecologyDesc: '龙脉汇流的内港核心，出没传奇级东煌守将。',
          spawns: [{id:142,weight:24},{id:144,weight:26},{id:98,weight:24},{id:111,weight:13},{id:147,weight:13}] }
      ],
      trialBoss: {
        name: '镇灵使 · 逸仙', roleLabel: '地域镇灵使',
        quote: '山海同心，其利断金。请赐教！', paletteKey: 'dragon',
        waves: [{ name: '镇灵使 · 逸仙', quote: '山海同心，其利断金。请赐教！', team: [{id:111,lv:56},{id:147,lv:56},{id:98,lv:60}] }]
      }
    },
    {
      id: 'ch_horizon', num: '✦', worldId: 'w01_azure', noCrystal: true, isHorizon: true,
      badgeName: '遥远地平线', regionName: '星海终途 · 遥远地平线', subTitle: '终途航道 · 劲敌试炼',
      crystalIcon: 'art/icons/ico_stargate.png', theme: 'azure_sunset',
      mapX: 838, mapY: 295, links: ['ch9'],
      recLv: 'Lv.56-68', rewardMin: 32000, rewardMax: 46000, unlockReq: 'ch8',
      trialPrereq: { minSteps: 50, minZones: 1 },
      zones: [
        { id: 'ch_hz_z0', name: '地平线前哨航道', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', minLv: 56, maxLv: 61, minStepsToAdvance: 6,
          ecologyDesc: '夕照倾洒的终途前哨海道，唯有历练成熟的编队能稳步推进。',
          spawns: [{id:121,weight:25},{id:133,weight:25},{id:86,weight:25},{id:130,weight:25}] },
        { id: 'ch_hz_z1', name: '星辉断崖海峡', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 59, maxLv: 64, minStepsToAdvance: 7,
          ecologyDesc: '雷光与星屑交织的险峻海峡，高阶精锐少女频频巡航。',
          spawns: [{id:122,weight:25},{id:135,weight:25},{id:87,weight:25},{id:143,weight:25}] },
        { id: 'ch_hz_z2', name: '苍穹尽头试炼道', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 62, maxLv: 66, minStepsToAdvance: 8,
          ecologyDesc: '通往冠位殿堂前的最后航道，传说少女隐现于星雾尽头。',
          spawns: [{id:93,weight:25},{id:106,weight:25},{id:99,weight:25},{id:88,weight:25}] }
      ],
      trialBoss: {
        name: '劲敌契约师 · 绯夜', roleLabel: '守关劲敌', isContractor: true, gender: 'female',
        portrait: 'art/icons/contractor_rival.png',
        quote: '跨越八大海域抵达地平线尽头……但在踏入冠位殿堂之前，先击败我再说吧！', paletteKey: 'law',
        waves: [{
          name: '劲敌契约师 · 绯夜', roleTag: '守关劲敌', isContractor: true, isMaster: true,
          portrait: 'art/icons/contractor_rival.png',
          quote: '跨越八大海域抵达地平线尽头……但在踏入冠位殿堂之前，先击败我再说吧！',
          team: [{id:121,lv:64},{id:83,lv:65},{id:143,lv:66},{id:146,lv:68}]
        }]
      }
    },
    {
      id: 'ch9', num: '👑', worldId: 'w01_azure',
      badgeName: '冠位通行证', regionName: '星穹竞技场 · 总司令部', subTitle: '五殿连战 · 四天王与冠军',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 918, mapY: 200, links: ['sp_mirror_sanctum'], isCrown: true, isGauntlet: true,
      recLv: 'Lv.64-80', rewardMin: 60000, rewardMax: 90000, unlockReq: 'ch_horizon',
      trialPrereq: { minSteps: 0, minZones: 0 },
      zones: [],
      gauntletHalls: [
        { stageIdx: 0, hallName: '第一殿 · 苍穹星翼殿', masterName: '四天王 · 瑟琳娜', roleTag: '四天王', aceId: 123, aceName: '约克城Ⅱ', retainerCount: 4, healAfter: true },
        { stageIdx: 1, hallName: '第二殿 · 绯狮王庭殿', masterName: '四天王 · 维多利亚', roleTag: '四天王', aceId: 134, aceName: '狮', retainerCount: 4, healAfter: true },
        { stageIdx: 2, hallName: '第三殿 · 紫电天守殿', masterName: '四天王 · 紫苑', roleTag: '四天王', aceId: 66, aceName: '武藏', retainerCount: 4, healAfter: true },
        { stageIdx: 3, hallName: '第四殿 · 铁穹暗曜殿', masterName: '四天王 · 赫尔薇格', roleTag: '四天王', aceId: 136, aceName: '胡腾', retainerCount: 4, healAfter: true },
        { stageIdx: 4, hallName: '最终殿 · 极霜冠位王座', masterName: '星穹冠军 · 阿纳斯塔西娅', roleTag: '星穹冠军', aceId: 148, aceName: '苏维埃萨尤斯', retainerCount: 4, healAfter: false }
      ],
      trialBoss: {
        name: '四天王 & 星穹冠军', roleLabel: '五殿25连战', isContractor: true, gender: 'female',
        portrait: 'art/icons/contractor_rival.png',
        quote: '每殿须先击败四名侍卫契约师，方可直面四天王与星穹冠军！每胜一名四天王，全队满状态恢复。', paletteKey: 'eagle',
        waves: [
          // 第一殿 · 苍穹星翼殿（瑟琳娜 · 约克城Ⅱ）
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 0, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿侍卫 · 艾米莉', quote: '请先通过第一殿的外围防线。', team: [{id:35,lv:64},{id:44,lv:65}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 1, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿侍卫 · 克拉拉', quote: '制空权由我们牢牢掌控！', team: [{id:38,lv:65},{id:41,lv:66}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 2, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿侍卫 · 温蒂', quote: '能突破星翼阵列的旅人屈指可数。', team: [{id:35,lv:66},{id:77,lv:67}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 3, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '翼殿首席 · 妮可', quote: '击败我，瑟琳娜大人便在殿后等你！', team: [{id:44,lv:67},{id:99,lv:68}] },
          { stageIdx: 0, stageName: '第一殿 · 苍穹星翼殿', subIdx: 4, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 123, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 瑟琳娜', quote: '以苍穹星翼之名，见证「约克城Ⅱ」的破晓之光吧！', team: [{id:99,lv:68},{id:146,lv:69},{id:123,lv:71}] },
          // 第二殿 · 绯狮王庭殿（维多利亚 · 狮）
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 0, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭侍卫 · 黛西', quote: '王庭的礼节，从接下首轮齐射开始。', team: [{id:47,lv:66},{id:50,lv:67}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 1, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭侍卫 · 玛格丽特', quote: '绯狮旗帜之下不容半步退缩！', team: [{id:122,lv:67},{id:82,lv:68}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 2, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭侍卫 · 艾琳娜', quote: '展现你配得上王庭荣耀的觉悟吧。', team: [{id:121,lv:68},{id:93,lv:69}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 3, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '狮庭首席 · 碧翠丝', quote: '不错！维多利亚大人的王座就在前方。', team: [{id:122,lv:69},{id:121,lv:70}] },
          { stageIdx: 1, stageName: '第二殿 · 绯狮王庭殿', subIdx: 4, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 134, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 维多利亚', quote: '皇家绯狮的怒吼即将席卷全场——「狮」，出阵！', team: [{id:93,lv:70},{id:121,lv:71},{id:134,lv:73}] },
          // 第三殿 · 紫电天守殿（紫苑 · 武藏）
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 0, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守侍卫 · 枫', quote: '踏入天守阁，便听听雷鸣的前奏吧。', team: [{id:67,lv:68},{id:68,lv:69}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 1, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守侍卫 · 葵', quote: '落樱与雷光，谁能斩断你的步伐？', team: [{id:72,lv:69},{id:73,lv:70}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 2, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守侍卫 · 椿', quote: '休想轻易接近紫苑大人的神座！', team: [{id:80,lv:70},{id:81,lv:71}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 3, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '天守首席 · 凛音', quote: '心眼如镜，迎接紫电天守的最终门扉。', team: [{id:133,lv:71},{id:135,lv:72}] },
          { stageIdx: 2, stageName: '第三殿 · 紫电天守殿', subIdx: 4, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 66, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 紫苑', quote: '天雷已然蓄满——让「武藏」的雷刃为你加冕吧！', team: [{id:133,lv:72},{id:135,lv:73},{id:66,lv:75}] },
          // 第四殿 · 铁穹暗曜殿（赫尔薇格 · 胡腾）
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 0, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜侍卫 · 芙蕾雅', quote: '钢铁的秩序不会因你的到来而动摇。', team: [{id:83,lv:70},{id:84,lv:71}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 1, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜侍卫 · 伊莎贝尔', quote: '感受来自暗曜铁穹的绝对压迫感吧。', team: [{id:92,lv:71},{id:88,lv:72}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 2, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜侍卫 · 卡米拉', quote: '能连克三殿确实有两下子，但到此为止了。', team: [{id:87,lv:72},{id:106,lv:73}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 3, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '暗曜首席 · 瓦尔基里', quote: '很好，去见识赫尔薇格大人的漆黑意志吧！', team: [{id:86,lv:73},{id:87,lv:74}] },
          { stageIdx: 3, stageName: '第四殿 · 铁穹暗曜殿', subIdx: 4, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 136, portrait: 'art/icons/contractor_rival.png', name: '四天王 · 赫尔薇格', quote: '无畏的挑战者啊，迎战我与「胡腾」的暗曜裁决！', team: [{id:106,lv:74},{id:86,lv:75},{id:136,lv:77}] },
          // 最终殿 · 极霜冠位王座（阿纳斯塔西娅 · 苏维埃萨尤斯）
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 0, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位近卫 · 娜塔莎', quote: '这里是极霜王座外廊，不许再向前半步。', team: [{id:124,lv:72},{id:127,lv:73}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 1, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位近卫 · 叶卡捷琳娜', quote: '北境的暴风雪会冻结每一丝破绽。', team: [{id:129,lv:73},{id:85,lv:74}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 2, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位近卫 · 奥尔加', quote: '唯有真正的王者才能立于冠军之前！', team: [{id:130,lv:74},{id:99,lv:75}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 3, roleTag: '殿堂侍卫', isContractor: true, isMaster: false, portrait: 'art/icons/contractor_rival.png', name: '冠位首席 · 斯维特兰娜', quote: '去吧，阿纳斯塔西娅陛下已在极霜王座等候多时！', team: [{id:130,lv:75},{id:85,lv:76}] },
          { stageIdx: 4, stageName: '最终殿 · 极霜冠位王座', subIdx: 4, roleTag: '星穹冠军', isContractor: true, isMaster: true, isChampion: true, aceId: 148, portrait: 'art/icons/contractor_rival.png', name: '星穹冠军 · 阿纳斯塔西娅', quote: '终于站到我面前了，契约师。以「苏维埃萨尤斯」与星穹冠军之名，全力一战！', team: [{id:130,lv:76},{id:85,lv:77},{id:148,lv:80}] }
        ]
      }
    },
    // 三大秘境地域
    {
      id: 'sp_sakura_abyss', num: '✿', worldId: 'w01_azure',
      badgeName: '风暴樱域', regionName: '秘境地域 · 风暴樱域', subTitle: '秘境海域 · 高阶稀有',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 420, links: [], isDungeon: true,
      recLv: 'Lv.42-52', rewardMin: 20000, rewardMax: 30000, unlockReq: 'ch5',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'sp_sk_z0', name: '暮樱风暴带', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', minLv: 40, maxLv: 46, minStepsToAdvance: 4,
          ecologyDesc: '被落樱风暴包围的外围海域，出没隐秘型少女。',
          spawns: [{id:67,weight:26},{id:68,weight:26},{id:72,weight:24},{id:73,weight:24}] },
        { id: 'sp_sk_z1', name: '幽樱神殿回廊', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', minLv: 45, maxLv: 50, minStepsToAdvance: 5,
          ecologyDesc: '沉寂已久的秘境神殿，稀有空母少女在此现踪。',
          spawns: [{id:78,weight:22},{id:133,weight:26},{id:75,weight:26},{id:76,weight:26}] },
        { id: 'sp_sk_z2', name: '风暴之眼祭坛', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 48, maxLv: 54, minStepsToAdvance: 6,
          ecologyDesc: '静谧风眼中的古老祭坛，聚集高稀有重樱主力。',
          spawns: [{id:135,weight:26},{id:66,weight:26},{id:80,weight:24},{id:81,weight:24}] }
      ],
      trialBoss: {
        name: '秘境镇灵使 · 赤城', roleLabel: '秘境镇灵使',
        quote: '敢踏入风暴樱域的人，便接受这漫天炽焰之樱吧！', paletteKey: 'sakura',
        waves: [{ name: '秘境镇灵使 · 赤城', quote: '敢踏入风暴樱域的人，便接受这漫天炽焰之樱吧！', team: [{id:75,lv:48},{id:80,lv:52}] }]
      }
    },
    {
      id: 'sp_polar_fortress', num: '❄', worldId: 'w01_azure',
      badgeName: '冰海要塞', regionName: '秘境地域 · 冰海要塞', subTitle: '秘境海域 · 极寒精英',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 645, mapY: 72, links: [], isDungeon: true,
      recLv: 'Lv.52-62', rewardMin: 28000, rewardMax: 42000, unlockReq: 'ch7',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'sp_pl_z0', name: '极光冰障区', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', minLv: 50, maxLv: 56, minStepsToAdvance: 4,
          ecologyDesc: '折射着极光的厚重冰墙带，常见寒霜巡洋少女。',
          spawns: [{id:84,weight:26},{id:92,weight:26},{id:127,weight:24},{id:129,weight:24}] },
        { id: 'sp_pl_z1', name: '永冻要塞外坞', tier: 1, tierLabel: '深层区域', theme: 'polar_ice', minLv: 54, maxLv: 60, minStepsToAdvance: 5,
          ecologyDesc: '沉睡于冰崖下的巨型钢坞，高阶精英少女盘踞于此。',
          spawns: [{id:86,weight:26},{id:87,weight:26},{id:130,weight:24},{id:115,weight:24}] },
        { id: 'sp_pl_z2', name: '零度核心冰殿', tier: 2, tierLabel: '核心区域', theme: 'polar_ice', minLv: 58, maxLv: 64, minStepsToAdvance: 6,
          ecologyDesc: '极寒能量凝聚的核心冰殿，传说少女偶有现身。',
          spawns: [{id:88,weight:28},{id:130,weight:24},{id:85,weight:24},{id:106,weight:24}] }
      ],
      trialBoss: {
        name: '秘境镇灵使 · 俾斯麦', roleLabel: '秘境镇灵使',
        quote: '冰海之下的钢铁要塞，岂容轻易撼动！', paletteKey: 'ironblood',
        waves: [{ name: '秘境镇灵使 · 俾斯麦', quote: '冰海之下的钢铁要塞，岂容轻易撼动！', team: [{id:87,lv:58},{id:106,lv:62}] }]
      }
    },
    {
      id: 'sp_mirror_sanctum', num: '◈', worldId: 'w01_azure',
      badgeName: '奇点 · 镜面圣域', regionName: '法则圣域 · 镜面圣域', subTitle: '法则圣域 · 双法则共鸣',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 918, mapY: 395, links: [], isDungeon: true, isSanctum: true,
      recLv: 'Lv.72-88', rewardMin: 68000, rewardMax: 110000, unlockReq: 'ch9',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'sp_ms_z0', name: '镜面外廊 · 记忆残响', tier: 0, tierLabel: '初始区域', theme: 'mirror_sanctum', minLv: 68, maxLv: 75, minStepsToAdvance: 4,
          ecologyDesc: '倒映星海记忆的镜像长廊，驻守高阶共鸣体。',
          spawns: [{id:135,weight:22},{id:66,weight:22},{id:86,weight:20},{id:87,weight:18},{id:88,weight:18}] },
        { id: 'sp_ms_z1', name: '奇点裂隙 · 星辉回廊', tier: 1, tierLabel: '深层区域', theme: 'mirror_sanctum', minLv: 74, maxLv: 81, minStepsToAdvance: 5,
          ecologyDesc: '时空交错的裂隙边缘，现身世界顶级传说少女。',
          spawns: [{id:99,weight:26},{id:146,weight:26},{id:149,weight:24},{id:150,weight:24}] },
        { id: 'sp_ms_z2', name: '双法则核心镜域', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 78, maxLv: 86, minStepsToAdvance: 6,
          ecologyDesc: '万界法则交汇之处，极低概率可感应天外古神「远神」。',
          spawns: [{id:149,weight:28},{id:150,weight:28},{id:146,weight:24},{id:9001,weight:20}] }
      ],
      trialBoss: {
        name: '法则少女 · 观察者·零 & 花园', roleLabel: '法则终极试炼',
        quote: '八大结晶已然共鸣，契约师……让我们见证你的万象之道。', paletteKey: 'law',
        waves: [{ name: '法则少女 · 观察者·零 & 花园', quote: '八大结晶已然共鸣，契约师……让我们见证你的万象之道。', team: [{id:149,lv:85},{id:150,lv:88}] }]
      }
    }
  ];

  Astral.REGIONS = Astral.CHAPTERS;
  Astral.getChapterById = function (chId) {
    return Astral.CHAPTERS.find(function (c) { return c.id === chId; }) || Astral.CHAPTERS[0];
  };
  Astral.getRegionById = Astral.getChapterById;
})();
