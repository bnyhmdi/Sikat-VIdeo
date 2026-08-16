import React, { useEffect, useRef } from 'react';

export default function BackgroundShader() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true });
    if (!gl) {
      // Fallback 2D grid
      const ctx = canvas.getContext('2d');
      let animationFrameId;
      const render2d = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animationFrameId = requestAnimationFrame(render2d);
      };
      render2d();
      return () => cancelAnimationFrame(animationFrameId);
    }

    const vertexShaderSource = `
      attribute vec2 position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      varying vec2 v_texCoord;

      void main() {
        vec2 st = v_texCoord;
        
        // Grid pattern for neobrutalism feel
        vec2 grid = fract(st * 28.0);
        float line = step(0.97, grid.x) + step(0.97, grid.y);
        
        vec2 pos = st * 2.0 - 1.0;
        pos.x *= u_resolution.x / u_resolution.y;
        
        // Warm off-white background with subtle grid lines
        vec3 color = vec3(0.976, 0.976, 0.976); 
        color = mix(color, vec3(0.88, 0.88, 0.88), line * 0.45); 

        // Floating geometric shapes with mouse interaction
        for(float i = 0.0; i < 14.0; i++) {
          float t = u_time * 0.25 + i * 42.1;
          vec2 objPos = vec2(
            sin(t * 0.6 + i) * 0.85, 
            cos(t * 0.4 + i * 1.3) * 0.65
          );
          
          // Mouse repulsion
          vec2 m = (u_mouse / u_resolution) * 2.0 - 1.0;
          m.x *= u_resolution.x / u_resolution.y;
          float distToMouse = length(pos - m);
          objPos += (pos - m) * (0.06 / (distToMouse + 0.15));
          
          float dist = length(pos - objPos);
          float shape = 0.0;
          
          // Shape variety
          if(mod(i, 3.0) == 0.0) {
            // Circles
            shape = smoothstep(0.045, 0.048, dist) - smoothstep(0.052, 0.055, dist);
          } else if(mod(i, 3.0) == 1.0) {
            // Squares
            vec2 q = abs(pos - objPos);
            float d = max(q.x, q.y);
            shape = step(0.035, d) - step(0.04, d);
          } else {
            // Diamonds / Triangles
            vec2 q = abs(pos - objPos);
            float d = q.x + q.y;
            shape = step(0.04, d) - step(0.046, d);
          }
          
          vec3 shapeColor;
          if(mod(i, 3.0) == 0.0) shapeColor = vec3(1.0, 0.87, 0.0); // Vibrant Yellow
          else if(mod(i, 3.0) == 1.0) shapeColor = vec3(0.0, 0.82, 1.0); // Electric Cyan
          else shapeColor = vec3(1.0, 0.36, 0.36); // Neo Coral Red
          
          color = mix(color, shapeColor, shape * 0.7);
        }
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    function createShader(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = [
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    const timeLocation = gl.getUniformLocation(program, "u_time");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = window.innerHeight - e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    let animationId;
    const render = (time) => {
      gl.uniform1f(timeLocation, time * 0.001);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(mouseLocation, mouseX, mouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none transition-opacity duration-500"
      style={{ opacity: 0.85 }}
    />
  );
}
