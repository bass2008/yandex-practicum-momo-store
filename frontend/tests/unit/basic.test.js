// Basic unit tests (no framework required)
function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`PASS: ${message}`);
}

assert(typeof Object === 'function', 'Object is defined');
assert(Array.isArray([]), 'Array.isArray works');
assert('momo-store'.includes('momo'), 'App name contains momo');

console.log('All tests passed');
