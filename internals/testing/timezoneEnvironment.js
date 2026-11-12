const { TestEnvironment } = require('jest-environment-jsdom');

// Test files get a copy of process.env, so the time zone can only be changed from the environment
class TimezoneEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context);
    this.originalTimezone = process.env.TZ;
    this.global.setTestTimezone = (timezone) => {
      process.env.TZ = timezone;
    };
  }

  async teardown() {
    process.env.TZ = this.originalTimezone;
    await super.teardown();
  }
}

module.exports = TimezoneEnvironment;
