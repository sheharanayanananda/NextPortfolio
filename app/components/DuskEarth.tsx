"use client";

import React, { useEffect, useRef, useState } from "react";

export interface DuskEarthProps {
  /**
   * Solar illumination / phase from 0.0 to 1.0:
   * 0.0 = New / dark
   * 0.25 = First Quarter
   * 0.50 = Full
   * 0.76 = Waxing Gibbous (matching DuskMoon)
   */
  phase?: number;
  /**
   * Angle of sunlight in degrees.
   * Default: -45.
   */
  angle?: number;
  /**
   * Peak opacity of the sunlit Earth surface.
   * Default: 0.92.
   */
  opacity?: number;
  /** Additional CSS class names */
  className?: string;
  /** Diameter in pixels */
  size?: number;
  /** Image source path */
  src?: string;
  /** Whether to show atmospheric blue bloom and rim */
  bloom?: boolean;
}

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
  uniform float uPhase;
  uniform float uSunAngle;
  uniform float uOpacity;
  uniform float uBloom;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float dist = length(p);
    if (dist > 1.0) {
      discard;
    }

    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.01) {
      discard;
    }

    // 3D sphere normal for true moon-phase terminator
    vec3 N = vec3(p.x, p.y, sqrt(max(0.0, 1.0 - dot(p, p))));

    // Phase angle beta from illumination (matching DuskMoon)
    float beta = acos(clamp(2.0 * uPhase - 1.0, -1.0, 1.0));
    vec3 S = normalize(vec3(
      sin(beta) * cos(uSunAngle),
      sin(beta) * sin(uSunAngle),
      cos(beta)
    ));

    float dot_sphere = dot(N, S);

    // Natural spherical terminator with soft atmospheric penumbra
    float t = clamp((dot_sphere - (-0.18)) / (0.32 - (-0.18)), 0.0, 1.0);
    float terminator = t * t * (3.0 - 2.0 * t);

    // Subtle atmospheric blue Fresnel rim on the sunlit limb (only when bloom is enabled)
    float fresnel = pow(1.0 - max(0.0, N.z), 3.2);
    vec3 atmoColor = vec3(0.42, 0.70, 0.98);
    vec3 finalRgb = mix(tex.rgb, atmoColor, fresnel * 0.42 * terminator * uBloom);

    // Sub-pixel smooth antialiased outer limb
    float limb = clamp((1.0 - dist) / 0.014, 0.0, 1.0);
    limb = limb * limb * (3.0 - 2.0 * limb);

    float alpha = tex.a * limb * terminator * uOpacity;
    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export default function DuskEarth({
  phase = 0.76,
  angle = -45,
  opacity = 0.92,
  className = "",
  size,
  src = "/earth_eu.png",
  bloom = true,
}: DuskEarthProps) {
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

    const uPhase = gl.getUniformLocation(program, "uPhase");
    const uSunAngle = gl.getUniformLocation(program, "uSunAngle");
    const uOpacity = gl.getUniformLocation(program, "uOpacity");
    const uBloom = gl.getUniformLocation(program, "uBloom");
    const uTexture = gl.getUniformLocation(program, "uTexture");

    const texture = gl.createTexture();
    const image = new Image();
    image.src = src;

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

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1i(uTexture, 0);
      gl.uniform1f(uPhase, phase);
      gl.uniform1f(uSunAngle, (angle * Math.PI) / 180);
      gl.uniform1f(uOpacity, opacity);
      gl.uniform1f(uBloom, bloom ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    image.onerror = () => {
      if (!cancelled) setUseFallback(true);
    };

    return () => {
      cancelled = true;
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, [phase, angle, opacity, src, bloom]);

  const style: React.CSSProperties = size
    ? { width: size, height: size }
    : {};

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      style={style}
    >
      {/* Atmospheric bloom */}
      {bloom && (
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 65% 35%, rgba(116, 155, 208, 0.45) 0%, rgba(158, 197, 255, 0.22) 45%, rgba(158, 197, 255, 0) 72%)",
            filter: "blur(18px)",
          }}
        />
      )}
      {!useFallback ? (
        <canvas
          ref={canvasRef}
          width={512}
          height={512}
          className={`relative w-full h-full object-contain ${
            bloom ? "drop-shadow-[0_0_24px_rgba(116,155,208,0.38)]" : ""
          }`}
          aria-label="Earth"
        />
      ) : (
        <img
          src={src}
          alt="Earth"
          className="w-full h-full object-contain rounded-full"
          style={{ opacity }}
          draggable={false}
        />
      )}
    </div>
  );
}
