"use client";

import React, { useEffect, useRef, useState } from "react";

const VS_SOURCE = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FS_SOURCE = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uTime;

  void main() {
    // Keep soil & root (bottom 28%) 100% static
    float height = clamp((0.72 - vUv.y) / 0.72, 0.0, 1.0);

    // Smooth continuous breeze bend along stem and leaves
    float bend = pow(height, 1.8) * (
      0.018 * sin(uTime * 1.35) +
      0.006 * sin(uTime * 2.7 + vUv.x * 4.0)
    );

    // Subtle vertical leaf-tip flutter
    float lift = pow(height, 2.2) * 0.004 * cos(uTime * 1.9 + vUv.x * 3.0);

    vec2 uv = vec2(vUv.x - bend, vUv.y - lift);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      discard;
    }

    gl_FragColor = texture2D(uTexture, uv);
  }
`;

export default function GenesisSapling({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });

    if (!gl) {
      setUseFallback(true);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VS_SOURCE);
    const fs = compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);
    if (!vs || !fs) {
      setUseFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setUseFallback(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setUseFallback(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uTexture = gl.getUniformLocation(program, "uTexture");
    const uTime = gl.getUniformLocation(program, "uTime");

    const texture = gl.createTexture();
    const image = new Image();
    image.src = "/slate_genesis_plant.png";

    let rafId = 0;
    let cancelled = false;

    image.onload = () => {
      if (cancelled) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const startTime = performance.now();
      const render = (now: number) => {
        if (cancelled) return;
        const elapsed = (now - startTime) / 1000;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform1i(uTexture, 0);
        gl.uniform1f(uTime, elapsed);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);
    };

    image.onerror = () => {
      if (!cancelled) setUseFallback(true);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {!useFallback ? (
        <canvas
          ref={canvasRef}
          width={524}
          height={613}
          className="w-full h-auto object-contain"
          aria-label="Slate Genesis Sprout"
        />
      ) : (
        <img
          src="/slate_genesis_plant.png"
          alt="Slate Genesis Sprout"
          className="w-full h-auto object-contain"
          draggable={false}
        />
      )}
    </div>
  );
}
