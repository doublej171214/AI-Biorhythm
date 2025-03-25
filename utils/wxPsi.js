"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var WxPsi;
(function (WxPsi) {
    var WAVE_CREST = 100;
    var ONE_DAY = 1000 * 3600 * 24;
    var PSI_PHYSICAL = 23;
    var PSI_SENSITIVE = 28;
    var PSI_INTELLECTUAL = 33;
    var FMT_YMD = "yyyy-MM-dd";
    var FMT_YMD_ZH = "yyyy年MM月dd日";
    /**
    * @1900-2100区间内的公历、农历互转
    * @charset  UTF-8
    * @Author  Ajing(JJonline@JJonline.Cn)
    * @Time  2014-7-21
    * @Version  $ID$
    * @公历转农历：calendar.solar2lunar(1987,11,01); //[you can ignore params of prefix 0]
    * @农历转公历：calendar.lunar2solar(1987,09,10); //[you can ignore params of prefix 0]
    */
    WxPsi.calendar = {
        /**
          * 农历1900-2100的润大小信息表
          * @Array Of Property
          * @return Hex
          */
        lunarInfo: [0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
            0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
            0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
            0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
            0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
            0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
            0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
            0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
            0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
            0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
            0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
            0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
            0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
            0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
            0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
            /**Add By JJonline@JJonline.Cn**/
            0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
            0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
            0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
            0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
            0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
            0x0d520],
        /**
          * 公历每个月份的天数普通表
          * @Array Of Property
          * @return Number
          */
        solarMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
        /**
          * 天干地支之天干速查表
          * @Array Of Property trans["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"]
          * @return Cn string
          */
        Gan: ["\u7532", "\u4e59", "\u4e19", "\u4e01", "\u620a", "\u5df1", "\u5e9a", "\u8f9b", "\u58ec", "\u7678"],
        /**
          * 天干地支之地支速查表
          * @Array Of Property
          * @trans["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"]
          * @return Cn string
          */
        Zhi: ["\u5b50", "\u4e11", "\u5bc5", "\u536f", "\u8fb0", "\u5df3", "\u5348", "\u672a", "\u7533", "\u9149", "\u620c", "\u4ea5"],
        /**
          * 天干地支之地支速查表<=>生肖
          * @Array Of Property
          * @trans["鼠","牛","虎","兔","龙","蛇","马","羊","猴","鸡","狗","猪"]
          * @return Cn string
          */
        Animals: ["\u9f20", "\u725b", "\u864e", "\u5154", "\u9f99", "\u86c7", "\u9a6c", "\u7f8a", "\u7334", "\u9e21", "\u72d7", "\u732a"],
        /**
          * 24节气速查表
          * @Array Of Property
          * @trans["小寒","大寒","立春","雨水","惊蛰","春分","清明","谷雨","立夏","小满","芒种","夏至","小暑","大暑","立秋","处暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"]
          * @return Cn string
          */
        solarTerm: ["\u5c0f\u5bd2", "\u5927\u5bd2", "\u7acb\u6625", "\u96e8\u6c34", "\u60ca\u86f0", "\u6625\u5206", "\u6e05\u660e", "\u8c37\u96e8", "\u7acb\u590f", "\u5c0f\u6ee1", "\u8292\u79cd", "\u590f\u81f3", "\u5c0f\u6691", "\u5927\u6691", "\u7acb\u79cb", "\u5904\u6691", "\u767d\u9732", "\u79cb\u5206", "\u5bd2\u9732", "\u971c\u964d", "\u7acb\u51ac", "\u5c0f\u96ea", "\u5927\u96ea", "\u51ac\u81f3"],
        /**
          * 1900-2100各年的24节气日期速查表
          * @Array Of Property
          * @return 0x string For splice
          */
        sTermInfo: ['9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e', '97bcf97c3598082c95f8c965cc920f',
            '97bd0b06bdb0722c965ce1cfcc920f', 'b027097bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e',
            '97bcf97c359801ec95f8c965cc920f', '97bd0b06bdb0722c965ce1cfcc920f', 'b027097bd097c36b0b6fc9274c91aa',
            '97b6b97bd19801ec9210c965cc920e', '97bcf97c359801ec95f8c965cc920f', '97bd0b06bdb0722c965ce1cfcc920f',
            'b027097bd097c36b0b6fc9274c91aa', '9778397bd19801ec9210c965cc920e', '97b6b97bd19801ec95f8c965cc920f',
            '97bd09801d98082c95f8e1cfcc920f', '97bd097bd097c36b0b6fc9210c8dc2', '9778397bd197c36c9210c9274c91aa',
            '97b6b97bd19801ec95f8c965cc920e', '97bd09801d98082c95f8e1cfcc920f', '97bd097bd097c36b0b6fc9210c8dc2',
            '9778397bd097c36c9210c9274c91aa', '97b6b97bd19801ec95f8c965cc920e', '97bcf97c3598082c95f8e1cfcc920f',
            '97bd097bd097c36b0b6fc9210c8dc2', '9778397bd097c36c9210c9274c91aa', '97b6b97bd19801ec9210c965cc920e',
            '97bcf97c3598082c95f8c965cc920f', '97bd097bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b97bd19801ec9210c965cc920e', '97bcf97c3598082c95f8c965cc920f', '97bd097bd097c35b0b6fc920fb0722',
            '9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e', '97bcf97c359801ec95f8c965cc920f',
            '97bd097bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e',
            '97bcf97c359801ec95f8c965cc920f', '97bd097bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b97bd19801ec9210c965cc920e', '97bcf97c359801ec95f8c965cc920f', '97bd097bd07f595b0b6fc920fb0722',
            '9778397bd097c36b0b6fc9210c8dc2', '9778397bd19801ec9210c9274c920e', '97b6b97bd19801ec95f8c965cc920f',
            '97bd07f5307f595b0b0bc920fb0722', '7f0e397bd097c36b0b6fc9210c8dc2', '9778397bd097c36c9210c9274c920e',
            '97b6b97bd19801ec95f8c965cc920f', '97bd07f5307f595b0b0bc920fb0722', '7f0e397bd097c36b0b6fc9210c8dc2',
            '9778397bd097c36c9210c9274c91aa', '97b6b97bd19801ec9210c965cc920e', '97bd07f1487f595b0b0bc920fb0722',
            '7f0e397bd097c36b0b6fc9210c8dc2', '9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e',
            '97bcf7f1487f595b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b97bd19801ec9210c965cc920e', '97bcf7f1487f595b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722',
            '9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e', '97bcf7f1487f531b0b0bb0b6fb0722',
            '7f0e397bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa', '97b6b97bd19801ec9210c965cc920e',
            '97bcf7f1487f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b97bd19801ec9210c9274c920e', '97bcf7f0e47f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b0bc920fb0722',
            '9778397bd097c36b0b6fc9210c91aa', '97b6b97bd197c36c9210c9274c920e', '97bcf7f0e47f531b0b0bb0b6fb0722',
            '7f0e397bd07f595b0b0bc920fb0722', '9778397bd097c36b0b6fc9210c8dc2', '9778397bd097c36c9210c9274c920e',
            '97b6b7f0e47f531b0723b0b6fb0722', '7f0e37f5307f595b0b0bc920fb0722', '7f0e397bd097c36b0b6fc9210c8dc2',
            '9778397bd097c36b0b70c9274c91aa', '97b6b7f0e47f531b0723b0b6fb0721', '7f0e37f1487f595b0b0bb0b6fb0722',
            '7f0e397bd097c35b0b6fc9210c8dc2', '9778397bd097c36b0b6fc9274c91aa', '97b6b7f0e47f531b0723b0b6fb0721',
            '7f0e27f1487f595b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722',
            '9778397bd097c36b0b6fc9274c91aa', '97b6b7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722',
            '7f0e397bd097c35b0b6fc920fb0722', '9778397bd097c36b0b6fc9274c91aa', '97b6b7f0e47f531b0723b0b6fb0721',
            '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b0bc920fb0722', '9778397bd097c36b0b6fc9274c91aa',
            '97b6b7f0e47f531b0723b0787b0721', '7f0e27f0e47f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b0bc920fb0722',
            '9778397bd097c36b0b6fc9210c91aa', '97b6b7f0e47f149b0723b0787b0721', '7f0e27f0e47f531b0723b0b6fb0722',
            '7f0e397bd07f595b0b0bc920fb0722', '9778397bd097c36b0b6fc9210c8dc2', '977837f0e37f149b0723b0787b0721',
            '7f07e7f0e47f531b0723b0b6fb0722', '7f0e37f5307f595b0b0bc920fb0722', '7f0e397bd097c35b0b6fc9210c8dc2',
            '977837f0e37f14998082b0787b0721', '7f07e7f0e47f531b0723b0b6fb0721', '7f0e37f1487f595b0b0bb0b6fb0722',
            '7f0e397bd097c35b0b6fc9210c8dc2', '977837f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721',
            '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722', '977837f0e37f14998082b0787b06bd',
            '7f07e7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e397bd097c35b0b6fc920fb0722',
            '977837f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722',
            '7f0e397bd07f595b0b0bc920fb0722', '977837f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721',
            '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b0bc920fb0722', '977837f0e37f14998082b0787b06bd',
            '7f07e7f0e47f149b0723b0787b0721', '7f0e27f0e47f531b0b0bb0b6fb0722', '7f0e397bd07f595b0b0bc920fb0722',
            '977837f0e37f14998082b0723b06bd', '7f07e7f0e37f149b0723b0787b0721', '7f0e27f0e47f531b0723b0b6fb0722',
            '7f0e397bd07f595b0b0bc920fb0722', '977837f0e37f14898082b0723b02d5', '7ec967f0e37f14998082b0787b0721',
            '7f07e7f0e47f531b0723b0b6fb0722', '7f0e37f1487f595b0b0bb0b6fb0722', '7f0e37f0e37f14898082b0723b02d5',
            '7ec967f0e37f14998082b0787b0721', '7f07e7f0e47f531b0723b0b6fb0722', '7f0e37f1487f531b0b0bb0b6fb0722',
            '7f0e37f0e37f14898082b0723b02d5', '7ec967f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721',
            '7f0e37f1487f531b0b0bb0b6fb0722', '7f0e37f0e37f14898082b072297c35', '7ec967f0e37f14998082b0787b06bd',
            '7f07e7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e37f0e37f14898082b072297c35',
            '7ec967f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722',
            '7f0e37f0e366aa89801eb072297c35', '7ec967f0e37f14998082b0787b06bd', '7f07e7f0e47f149b0723b0787b0721',
            '7f0e27f1487f531b0b0bb0b6fb0722', '7f0e37f0e366aa89801eb072297c35', '7ec967f0e37f14998082b0723b06bd',
            '7f07e7f0e47f149b0723b0787b0721', '7f0e27f0e47f531b0723b0b6fb0722', '7f0e37f0e366aa89801eb072297c35',
            '7ec967f0e37f14998082b0723b06bd', '7f07e7f0e37f14998083b0787b0721', '7f0e27f0e47f531b0723b0b6fb0722',
            '7f0e37f0e366aa89801eb072297c35', '7ec967f0e37f14898082b0723b02d5', '7f07e7f0e37f14998082b0787b0721',
            '7f07e7f0e47f531b0723b0b6fb0722', '7f0e36665b66aa89801e9808297c35', '665f67f0e37f14898082b0723b02d5',
            '7ec967f0e37f14998082b0787b0721', '7f07e7f0e47f531b0723b0b6fb0722', '7f0e36665b66a449801e9808297c35',
            '665f67f0e37f14898082b0723b02d5', '7ec967f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721',
            '7f0e36665b66a449801e9808297c35', '665f67f0e37f14898082b072297c35', '7ec967f0e37f14998082b0787b06bd',
            '7f07e7f0e47f531b0723b0b6fb0721', '7f0e26665b66a449801e9808297c35', '665f67f0e37f1489801eb072297c35',
            '7ec967f0e37f14998082b0787b06bd', '7f07e7f0e47f531b0723b0b6fb0721', '7f0e27f1487f531b0b0bb0b6fb0722'],
        /**
          * 数字转中文速查表
          * @Array Of Property
          * @trans ['日','一','二','三','四','五','六','七','八','九','十']
          * @return Cn string
          */
        nStr1: ["\u65e5", "\u4e00", "\u4e8c", "\u4e09", "\u56db", "\u4e94", "\u516d", "\u4e03", "\u516b", "\u4e5d", "\u5341"],
        /**
          * 日期转农历称呼速查表
          * @Array Of Property
          * @trans ['初','十','廿','卅']
          * @return Cn string
          */
        nStr2: ["\u521d", "\u5341", "\u5eff", "\u5345"],
        /**
          * 月份转农历称呼速查表
          * @Array Of Property
          * @trans ['正','一','二','三','四','五','六','七','八','九','十','冬','腊']
          * @return Cn string
          */
        nStr3: ["\u6b63", "\u4e8c", "\u4e09", "\u56db", "\u4e94", "\u516d", "\u4e03", "\u516b", "\u4e5d", "\u5341", "\u51ac", "\u814a"],
        /**
          * 返回农历y年一整年的总天数
          * @param lunar Year
          * @return Number
          * @eg:var count = calendar.lYearDays(1987) ;//count=387
          */
        lYearDays: function (y) {
            var i, sum = 348;
            for (i = 0x8000; i > 0x8; i >>= 1) {
                sum += (WxPsi.calendar.lunarInfo[y - 1900] & i) ? 1 : 0;
            }
            return (sum + WxPsi.calendar.leapDays(y));
        },
        /**
          * 返回农历y年闰月是哪个月；若y年没有闰月 则返回0
          * @param lunar Year
          * @return Number (0-12)
          * @eg:var leapMonth = calendar.leapMonth(1987) ;//leapMonth=6
          */
        leapMonth: function (y) {
            return (WxPsi.calendar.lunarInfo[y - 1900] & 0xf);
        },
        /**
          * 返回农历y年闰月的天数 若该年没有闰月则返回0
          * @param lunar Year
          * @return Number (0、29、30)
          * @eg:var leapMonthDay = calendar.leapDays(1987) ;//leapMonthDay=29
          */
        leapDays: function (y) {
            if (WxPsi.calendar.leapMonth(y)) {
                return ((WxPsi.calendar.lunarInfo[y - 1900] & 0x10000) ? 30 : 29);
            }
            return (0);
        },
        /**
          * 返回农历y年m月（非闰月）的总天数，计算m为闰月时的天数请使用leapDays方法
          * @param lunar Year
          * @return Number (-1、29、30)
          * @eg:var MonthDay = calendar.monthDays(1987,9) ;//MonthDay=29
          */
        monthDays: function (y, m) {
            if (m > 12 || m < 1) {
                return -1;
            } //月份参数从1至12，参数错误返回-1
            return ((WxPsi.calendar.lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29);
        },
        /**
          * 返回公历(!)y年m月的天数
          * @param solar Year
          * @return Number (-1、28、29、30、31)
          * @eg:var solarMonthDay = calendar.leapDays(1987) ;//solarMonthDay=30
          */
        solarDays: function (y, m) {
            if (m > 12 || m < 1) {
                return -1;
            } //若参数错误 返回-1
            var ms = m - 1;
            if (ms == 1) {
                return (((y % 4 == 0) && (y % 100 != 0) || (y % 400 == 0)) ? 29 : 28);
            }
            else {
                return (WxPsi.calendar.solarMonth[ms]);
            }
        },
        /**
          * 传入offset偏移量返回干支
          * @param offset 相对甲子的偏移量
          * @return Cn string
          */
        toGanZhi: function (offset) {
            return (WxPsi.calendar.Gan[offset % 10] + WxPsi.calendar.Zhi[offset % 12]);
        },
        /**
          * 传入公历(!)y年获得该年第n个节气的公历日期
          * @param y公历年(1900-2100)；n二十四节气中的第几个节气(1~24)；从n=1(小寒)算起
          * @return day Number
          * @eg:var _24 = calendar.getTerm(1987,3) ;//_24=4;意即1987年2月4日立春
          */
        getTerm: function (y, n) {
            if (y < 1900 || y > 2100) {
                return -1;
            }
            if (n < 1 || n > 24) {
                return -1;
            }
            var _table = WxPsi.calendar.sTermInfo[y - 1900];
            var _info = [
                parseInt('0x' + _table.substr(0, 5)).toString(),
                parseInt('0x' + _table.substr(5, 5)).toString(),
                parseInt('0x' + _table.substr(10, 5)).toString(),
                parseInt('0x' + _table.substr(15, 5)).toString(),
                parseInt('0x' + _table.substr(20, 5)).toString(),
                parseInt('0x' + _table.substr(25, 5)).toString()
            ];
            var _calday = [
                _info[0].substr(0, 1),
                _info[0].substr(1, 2),
                _info[0].substr(3, 1),
                _info[0].substr(4, 2),
                _info[1].substr(0, 1),
                _info[1].substr(1, 2),
                _info[1].substr(3, 1),
                _info[1].substr(4, 2),
                _info[2].substr(0, 1),
                _info[2].substr(1, 2),
                _info[2].substr(3, 1),
                _info[2].substr(4, 2),
                _info[3].substr(0, 1),
                _info[3].substr(1, 2),
                _info[3].substr(3, 1),
                _info[3].substr(4, 2),
                _info[4].substr(0, 1),
                _info[4].substr(1, 2),
                _info[4].substr(3, 1),
                _info[4].substr(4, 2),
                _info[5].substr(0, 1),
                _info[5].substr(1, 2),
                _info[5].substr(3, 1),
                _info[5].substr(4, 2),
            ];
            return parseInt(_calday[n - 1]);
        },
        /**
          * 传入农历数字月份返回汉语通俗表示法
          * @param lunar month
          * @return Cn string
          * @eg:var cnMonth = calendar.toChinaMonth(12) ;//cnMonth='腊月'
          */
        toChinaMonth: function (m) {
            if (m > 12 || m < 1) {
                return -1;
            } //若参数错误 返回-1
            var s = WxPsi.calendar.nStr3[m - 1];
            s += "\u6708"; //加上月字
            return s;
        },
        /**
          * 传入农历日期数字返回汉字表示法
          * @param lunar day
          * @return Cn string
          * @eg:var cnDay = calendar.toChinaDay(21) ;//cnMonth='廿一'
          */
        toChinaDay: function (d) {
            var s;
            switch (d) {
                case 10:
                    s = '\u521d\u5341';
                    break;
                case 20:
                    s = '\u4e8c\u5341';
                    break;
                case 30:
                    s = '\u4e09\u5341';
                    break;
                default:
                    s = WxPsi.calendar.nStr2[Math.floor(d / 10)];
                    s += WxPsi.calendar.nStr1[d % 10];
            }
            return (s);
        },
        /**
          * 年份转生肖[!仅能大致转换] => 精确划分生肖分界线是“立春”
          * @param y year
          * @return Cn string
          * @eg:var animal = calendar.getAnimal(1987) ;//animal='兔'
          */
        getAnimal: function (y) {
            return WxPsi.calendar.Animals[(y - 4) % 12];
        },
        /**
          * 传入公历年月日获得详细的公历、农历object信息 <=>JSON
          * @param y  solar year
          * @param m solar month
          * @param d  solar day
          * @return JSON object
          * @eg:console.log(calendar.solar2lunar(1987,11,01));
          */
        solar2lunar: function (y, m, d) {
            if (y < 1900 || y > 2100) {
                return -1;
            } //年份限定、上限
            if (y == 1900 && m == 1 && d < 31) {
                return -1;
            } //下限
            if (!y) {
                var objDate = new Date();
            }
            else {
                var objDate = new Date(y, m - 1, d);
            }
            var i, leap = 0, temp = 0;
            //修正ymd参数
            var y = objDate.getFullYear(), m = objDate.getMonth() + 1, d = objDate.getDate();
            var offset = (Date.UTC(objDate.getFullYear(), objDate.getMonth(), objDate.getDate()) - Date.UTC(1900, 0, 31)) / 86400000;
            for (i = 1900; i < 2101 && offset > 0; i++) {
                temp = WxPsi.calendar.lYearDays(i);
                offset -= temp;
            }
            if (offset < 0) {
                offset += temp;
                i--;
            }
            //是否今天
            var isTodayObj = new Date(), isToday = false;
            if (isTodayObj.getFullYear() == y && isTodayObj.getMonth() + 1 == m && isTodayObj.getDate() == d) {
                isToday = true;
            }
            //星期几
            var nWeek = objDate.getDay(), cWeek = WxPsi.calendar.nStr1[nWeek];
            if (nWeek == 0) {
                nWeek = 7;
            } //数字表示周几顺应天朝周一开始的惯例
            //农历年
            var year = i;
            var leap = WxPsi.calendar.leapMonth(i); //闰哪个月
            var isLeap = false;
            //效验闰月
            for (i = 1; i < 13 && offset > 0; i++) {
                //闰月
                if (leap > 0 && i == (leap + 1) && isLeap == false) {
                    --i;
                    isLeap = true;
                    temp = WxPsi.calendar.leapDays(year); //计算农历闰月天数
                }
                else {
                    temp = WxPsi.calendar.monthDays(year, i); //计算农历普通月天数
                }
                //解除闰月
                if (isLeap == true && i == (leap + 1)) {
                    isLeap = false;
                }
                offset -= temp;
            }
            if (offset == 0 && leap > 0 && i == leap + 1)
                if (isLeap) {
                    isLeap = false;
                }
                else {
                    isLeap = true;
                    --i;
                }
            if (offset < 0) {
                offset += temp;
                --i;
            }
            //农历月
            var month = i;
            //农历日
            var day = offset + 1;
            //天干地支处理
            var sm = m - 1;
            var term3 = WxPsi.calendar.getTerm(year, 3); //该农历年立春日期
            var gzY = WxPsi.calendar.toGanZhi(year - 4); //普通按年份计算，下方尚需按立春节气来修正
            //依据立春日进行修正gzY
            if (sm < 2 && d < term3) {
                gzY = WxPsi.calendar.toGanZhi(year - 5);
            }
            else {
                gzY = WxPsi.calendar.toGanZhi(year - 4);
            }
            //月柱 1900年1月小寒以前为 丙子月(60进制12)
            var firstNode = WxPsi.calendar.getTerm(y, (m * 2 - 1)); //返回当月「节」为几日开始
            var secondNode = WxPsi.calendar.getTerm(y, (m * 2)); //返回当月「节」为几日开始
            //依据12节气修正干支月
            var gzM = WxPsi.calendar.toGanZhi((y - 1900) * 12 + m + 11);
            if (d >= firstNode) {
                gzM = WxPsi.calendar.toGanZhi((y - 1900) * 12 + m + 12);
            }
            //传入的日期的节气与否
            var isTerm = false;
            var Term = null;
            if (firstNode == d) {
                isTerm = true;
                Term = WxPsi.calendar.solarTerm[m * 2 - 2];
            }
            if (secondNode == d) {
                isTerm = true;
                Term = WxPsi.calendar.solarTerm[m * 2 - 1];
            }
            //日柱 当月一日与 1900/1/1 相差天数
            var dayCyclical = Date.UTC(y, sm, 1, 0, 0, 0, 0) / 86400000 + 25567 + 10;
            var gzD = WxPsi.calendar.toGanZhi(dayCyclical + d - 1);
            return { 'lYear': year, 'lMonth': month, 'lDay': day, 'Animal': WxPsi.calendar.getAnimal(year), 'IMonthCn': (isLeap ? "\u95f0" : '') + WxPsi.calendar.toChinaMonth(month), 'IDayCn': WxPsi.calendar.toChinaDay(day), 'cYear': y, 'cMonth': m, 'cDay': d, 'gzYear': gzY, 'gzMonth': gzM, 'gzDay': gzD, 'isToday': isToday, 'isLeap': isLeap, 'nWeek': nWeek, 'ncWeek': "\u661f\u671f" + cWeek, 'isTerm': isTerm, 'Term': Term };
        },
        /**
          * 传入公历年月日以及传入的月份是否闰月获得详细的公历、农历object信息 <=>JSON
          * @param y  lunar year
          * @param m lunar month
          * @param d  lunar day
          * @param isLeapMonth  lunar month is leap or not.
          * @return JSON object
          * @eg:console.log(calendar.lunar2solar(1987,9,10));
          */
        lunar2solar: function (y, m, d, isLeapMonth) {
            var leapOffset = 0;
            var leapMonth = WxPsi.calendar.leapMonth(y);
            var leapDay = WxPsi.calendar.leapDays(y);
            if (isLeapMonth && (leapMonth != m)) {
                return -1;
            } //传参要求计算该闰月公历 但该年得出的闰月与传参的月份并不同
            if (y == 2100 && m == 12 && d > 1 || y == 1900 && m == 1 && d < 31) {
                return -1;
            } //超出了最大极限值
            var day = WxPsi.calendar.monthDays(y, m);
            if (y < 1900 || y > 2100 || d > day) {
                return -1;
            } //参数合法性效验
            //计算农历的时间差
            var offset = 0;
            for (var i = 1900; i < y; i++) {
                offset += WxPsi.calendar.lYearDays(i);
            }
            var leap = 0, isAdd = false;
            for (var i = 1; i < m; i++) {
                leap = WxPsi.calendar.leapMonth(y);
                if (!isAdd) {
                    if (leap <= i && leap > 0) {
                        offset += WxPsi.calendar.leapDays(y);
                        isAdd = true;
                    }
                }
                offset += WxPsi.calendar.monthDays(y, i);
            }
            //转换闰月农历 需补充该年闰月的前一个月的时差
            if (isLeapMonth) {
                offset += day;
            }
            //1900年农历正月一日的公历时间为1900年1月30日0时0分0秒(该时间也是本农历的最开始起始点)
            var stmap = Date.UTC(1900, 1, 30, 0, 0, 0);
            var calObj = new Date((offset + d - 31) * 86400000 + stmap);
            var cY = calObj.getUTCFullYear();
            var cM = calObj.getUTCMonth() + 1;
            var cD = calObj.getUTCDate();
            return WxPsi.calendar.solar2lunar(cY, cM, cD);
        }
    };
    //===========================================================
    var mys = ["聪明人是快乐的，自以为聪明的才烦恼。帮助别人减轻三分烦恼，自己就会享受七分快乐。",
        "每个人都有潜在的能量，只是很容易被习惯所掩盖，被时间所迷离，被惰性所消磨。",
        "有理想在的地方，地狱就是天堂。有希望在的地方，痛苦也成欢乐。",
        "不要对挫折叹气，姑且把这一切看成是在你成大事之前，必须经受的准备工作。",
        "河流之所以能够到达目的地，是因为它懂得怎样避开障碍。",
        "一个成功的竞争者应该经得起风雨，应该具有抗挫折的能力。在竞争中流泪是弱者，只有在困境中奋起，才能成为强者。",
        "成功沒有捷径，历史上有成就的人，总是敢于行动，也会经常失败。不要让对失败的恐惧，绊住你尝试新事物的脚步。",
        "学会理解，因为只有理解别人，才会被别人理解。",
        "学会忘记，因为只有忘记已经失去的才能立足当前，展望未来。",
        "学会快乐，因为只有开心度过每一天，活得才精彩。",
        "心宽阔了，才能明白没有一个人是孤岛，才能欣赏到对岸的风景，才能懂得如何接纳他人。",
        "当困难来临时，用微笑去面对，用智慧去解决。",
        "没有人富有的可以不用别人的帮助，也没有人穷的不能在某方面给他人帮助。",
        "规划的根本目的是为了更快、更有效地达成目标。",
        "不要惧怕学习，知识是没有重量的，你永远可以轻易的带着它与你同行。",
        "别害怕承认你并非完美。正因如此，我们才得以藉由这脆弱的细丝紧密地串绑在一起。",
        "在你有一肚子火要发之前，先给自己10分钟沉思一会儿。",
        "收敛自己的脾气，偶尔要刻意沉默，因为冲动会做下让自己无法挽回的事情。",
        "试着重新开始吧，要知道，多抱怨一天，就少幸福一天，多回头看一天，就少前进一天。",
        "人生就像一张有去无回的单程车票，没有彩排，每一场都是现场直播。把握好每次演出便是对人生最好的珍惜。",
        "高傲自大只能让你止步不前，但是正直和谦虚可以引领你走向成功。",
        "要么你去驾驭生命，要么是生命驾驭你。",
        "一般人会在困境面前浑身发抖，而成大事者则能把困境变为成功的有力跳板。",
        "成大事者的特点之一是：善于靠借力、借热去营造成功的局势，从而能把一件件难以办成的事办成，实现自己人生的规划。",
        "如果你想要更上一层楼，就为别人提供超出预期更多更好的服务。",
        "没有问题就是最大的问题。没有问题的安逸如同没有引爆的地雷一样危险。",
        "失败能打垮人的头脑，胜利也能冲昏人的头脑。",
        "天时不如地利，地利不如人和。",
        "人们经常抱怨天气不好，实际上并不是天气不好。只要自己有乐观自信的心情，天天都是好天气。",
        "一个人的目标是从梦想开始的，一个人的幸福是从心态上把握的，而一个人的成功则是在行动中实现的。因为只有行动，才是否滋润你成功的食物和泉水。"
    ];
    WxPsi.WEEKS = ["日", "一", "二", "三", "四", "五", "六"];
    WxPsi.DateFmt = {
        formatDate: function (date, format) {
            var obj = {
                "M+": date.getMonth() + 1,
                "d+": date.getDate(),
                "h+": date.getHours(),
                "m+": date.getMinutes(),
                "s+": date.getSeconds(),
                "q+": Math.floor((date.getMonth() + 3) / 3),
                "S": date.getMilliseconds()
            };
            if (/(y+)/.test(format)) {
                format = format.replace(RegExp.$1, (date.getFullYear() + "").substr(4 - RegExp.$1.length));
            }
            for (var k in obj) {
                if (new RegExp("(" + k + ")").test(format)) {
                    var v = obj[k] + "";
                    format = format.replace(RegExp.$1, RegExp.$1.length == 1 ? v : ("00" + v).substr(v.length));
                }
            }
            return format;
        }
    };
    var Psi = /** @class */ (function () {
        function Psi(userData) {
            this.viewDate = new Date();
            this.userData = userData;
            var birthday = userData.birthday;
            userData.displayBirthday = WxPsi.DateFmt.formatDate(birthday, FMT_YMD_ZH);
            userData.lunar = WxPsi.calendar.solar2lunar(birthday.getFullYear(), birthday.getMonth() + 1, birthday.getDate());
            var lYear = userData.lunar.lYear;
            var lMonth = userData.lunar.lMonth;
            if (lMonth < 10) {
                lMonth = '0' + lMonth;
            }
            var lDay = userData.lunar.lDay;
            if (lDay < 10) {
                lDay = '0' + lDay;
            }
            userData.lunarBirthday = new Date(lYear + "-" + lMonth + "-" + lDay);
            userData.displayLunarBirthday = WxPsi.DateFmt.formatDate(userData.lunarBirthday, FMT_YMD);
            userData.live = this.dateDiff(this.userData.birthday, new Date(WxPsi.DateFmt.formatDate(new Date(), FMT_YMD)));
        }
        Psi.prototype.dateDiff = function (stDate, etDate) {
            var dy = etDate.getTime() - stDate.getTime();
            return dy / ONE_DAY;
        };
        Psi.prototype.getMonthLastDay = function (viewMonth) {
            var vd = new Date();
            vd.setDate(1); //设置为月初，这样下个月加1才正常
            vd.setMonth(viewMonth + 1);
            vd.setDate(0); //月分加1后，设置为0即最后一天。
            return vd.getDate();
        };
        Psi.prototype.calcPsis = function () {
            this.todayStr = WxPsi.DateFmt.formatDate(new Date(), FMT_YMD);
            this.today = new Date(this.todayStr);
            this.viewYearMonth = new Date(WxPsi.DateFmt.formatDate(this.viewDate, "yyyy-MM-01"));
            this.displayViewYearMonth = WxPsi.DateFmt.formatDate(this.viewYearMonth, 'yyyy年MM月');
            this.lastDay = this.getMonthLastDay(this.viewYearMonth.getMonth());
            var stYearDate = new Date();
            stYearDate.setFullYear(stYearDate.getFullYear() - 80);
            this.pickerBirthdaySt = WxPsi.DateFmt.formatDate(stYearDate, FMT_YMD);
            stYearDate.setFullYear(new Date().getFullYear() - 30);
            if (this.userData.birthday) {
                this.pickerBirthdayDefault = WxPsi.DateFmt.formatDate(this.userData.birthday, FMT_YMD);
            }
            else {
                this.pickerBirthdayDefault = WxPsi.DateFmt.formatDate(stYearDate, FMT_YMD);
            }
            this.pickerBirthdayEt = this.todayStr;
            var psiValues = [[], [], []];
            var realViewDate = new Date(this.viewYearMonth.getTime());
            for (var i = 1; i <= this.lastDay; i++) {
                realViewDate.setDate(i);
                var calcPsiValues = this.calcOneDayPsi(realViewDate);
                psiValues[0].push(calcPsiValues[0]);
                psiValues[1].push(calcPsiValues[1]);
                psiValues[2].push(calcPsiValues[2]);
            }
            this.calcBirthdayCountdowns();
            this.todayTip = this.todayStr + " \u661F\u671F" + WxPsi.WEEKS[this.today.getDay()] + "\uFF0C\u519C\u5386" + this.todayLunarStr;
            this.todayPsiValues = this.calcOneDayPsi();
            return psiValues;
        };
        Psi.prototype.calcOneDayPsi = function (vd) {
            var tempViewDate = new Date(WxPsi.DateFmt.formatDate(vd || new Date(), FMT_YMD));
            var day = this.dateDiff(this.userData.birthday, tempViewDate);
            if (day <= 0) {
                return [0, 0, 0];
            }
            var psiPhysical = this.calcPsi(day, PSI_PHYSICAL);
            var psiSensitive = this.calcPsi(day, PSI_SENSITIVE);
            var psiIntellectual = this.calcPsi(day, PSI_INTELLECTUAL);
            //console.log(tempViewDate+"|"+psiPhysical+"|"+psiSensitive+"|"+psiIntellectual)
            return [psiPhysical, psiSensitive, psiIntellectual];
        };
        Psi.prototype.calcPsi = function (day, psiCycle) {
            var data = WAVE_CREST * Math.sin(2 * Math.PI * day / Math.round(psiCycle));
            data = +data.toFixed(0);
            data = data == -0 ? 0 : data;
            return data;
        };
        Psi.prototype.calcBirthdayCountdowns = function () {
            this.todayLunar = WxPsi.calendar.solar2lunar(this.today.getFullYear(), this.today.getMonth() + 1, this.today.getDate());
            var lYear = this.todayLunar.lYear;
            var lMonth = this.todayLunar.lMonth;
            var lDay = this.todayLunar.lDay;
            this.todayLunarStr = lYear + "-" + lMonth + "-" + (lDay < 10 ? '0' + lDay : lDay);
            this.userData.lunarBirthdayCountdown = this.calcBirthdayCountdown(new Date(this.todayLunarStr), this.userData.lunarBirthday);
            this.userData.birthdayCountdown = this.calcBirthdayCountdown(this.today, this.userData.birthday);
            if (this.userData.birthdayCountdown <= 1 || this.userData.lunarBirthdayCountdown <= 1) {
                this.userData.birthdayTip = "祝您生日快乐，收礼物，领红包，万事如愿！";
            }
            if (this.userData.birthdayCountdown > 0 && this.userData.birthdayCountdown <= 20) {
                this.userData.birthdayTip = this.userData.birthdayCountdown + "\u5929\u540E\u5C06\u662F\u4F60\u7684\u516C\u5386\u751F\u65E5\uFF01";
            }
            if (this.userData.lunarBirthdayCountdown > 0 && this.userData.lunarBirthdayCountdown <= 20) {
                this.userData.birthdayTip = this.userData.lunarBirthdayCountdown + "\u5929\u540E\u5C06\u662F\u4F60\u7684\u519C\u5386\u751F\u65E5\uFF01";
            }
        };
        Psi.prototype.calcBirthdayCountdown = function (today, birthday) {
            var nextBirthday = new Date(today.getFullYear() + "-" + (birthday.getMonth() + 1) + "-" + birthday.getDate());
            var nextDay = this.dateDiff(today, nextBirthday);
            if (nextDay < 0) {
                nextBirthday.setFullYear(today.getFullYear() + 1);
                nextDay = this.dateDiff(today, nextBirthday);
            }
            return nextDay;
        };
        Psi.prototype.viewPreMonth = function () {
            this.viewDate.setDate(1);
            this.viewDate.setMonth(this.viewDate.getMonth() - 1);
            return this.calcPsis();
        };
        Psi.prototype.viewNextMonth = function () {
            this.viewDate.setDate(1);
            this.viewDate.setMonth(this.viewDate.getMonth() + 1);
            return this.calcPsis();
        };
        Psi.prototype.viewCurrentMonth = function () {
            this.viewDate = new Date();
            return this.calcPsis();
        };
        Psi.prototype.everyDayMsg = function () {
            var max = mys.length; // 获得array数组的长度
            var index = Math.floor(Math.random() * max); // 生成0~array数组长度之间的随机数(包括0,不包括max)
            return "※ " + mys[index];
        };
        return Psi;
    }());
    WxPsi.Psi = Psi;
})(WxPsi = exports.WxPsi || (exports.WxPsi = {}));
module.exports = WxPsi;
