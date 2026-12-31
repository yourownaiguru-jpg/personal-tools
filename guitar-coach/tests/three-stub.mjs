// Lets modules that only read the global THREE at load time be imported in Node, where there is no 3D (the content checks do not draw anything).
globalThis.THREE = new Proxy(function () {}, { get: () => new Proxy(function () {}, { get: () => 0 }) });
