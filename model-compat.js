/* TensorFlow.js equivalent of Keras math.multiply with a fixed RGB vector. */
(function (tf) {
  class FixedChannelScale extends tf.layers.Layer {
    static className = 'FixedChannelScale';
    constructor(config) {
      super(config);
      this.scale = config.scale;
    }
    call(inputs) {
      const pixels = Array.isArray(inputs) ? inputs[0] : inputs;
      return tf.tidy(() => pixels.mul(tf.tensor1d(this.scale)));
    }
    computeOutputShape(shape) { return shape; }
    getConfig() { return { ...super.getConfig(), scale: this.scale }; }
  }
  tf.serialization.registerClass(FixedChannelScale);
})(typeof module === 'object' ? require('./tf.min.js') : window.tf);
