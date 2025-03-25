// 在 /utils 目录下创建独立工具类文件
// 文件路径：/utils/BioRhythmCalculator.js

class DateCalculator {
  constructor(birthDate) {
    this.birthDate = new Date(birthDate.replace(/-/g, '/')); // 兼容iOS日期格式
    this.today = new Date();
  }

  // 计算存活天数
  getTotalDays() {
    const timeDiff = this.today - this.birthDate;
    return Math.floor(timeDiff / (24 * 3600 * 1000));
  }
}

class BioRhythm {
  constructor(daysAlive) {
    this.daysAlive = daysAlive;
    this.cycles = {
      physical: 23,
      emotional: 28,
      intellectual: 33
    };
  }

  // 判断单个周期状态
  _getCycleStatus(cycleLength) {
    const remainder = this.daysAlive % cycleLength;
    const halfCycle = cycleLength / 2;

    if (remainder <= 3 || remainder >= cycleLength - 3) {
      return { status: 'critical', percent: (remainder / cycleLength * 100).toFixed(1) };
    }
    return {
      status: remainder < halfCycle ? 'high' : 'low',
      percent: (remainder / cycleLength * 100).toFixed(1)
    };
  }

  // 获取全部周期数据
  getAllCycles() {
    return {
      physical: this._getCycleStatus(this.cycles.physical),
      emotional: this._getCycleStatus(this.cycles.emotional),
      intellectual: this._getCycleStatus(this.cycles.intellectual)
    };
  }
}

module.exports = { DateCalculator, BioRhythm }; // 导出类