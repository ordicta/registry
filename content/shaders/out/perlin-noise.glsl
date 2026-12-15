#version 450
layout(row_major) uniform;
layout(row_major) buffer;
struct Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
};

layout(binding = 0)
layout(std140) uniform block_Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
}u_0;
vec3 saturate_0(vec3 x_0)
{
    return clamp(x_0, vec3(0.0), vec3(1.0));
}

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

vec2 grad2_0(vec2 c_0)
{
    float a_0 = hash21_0(c_0) * 6.2831854820251465;
    return vec2(cos(a_0), sin(a_0));
}

float perlin2_0(vec2 p_1)
{
    vec2 i_0 = floor(p_1);
    vec2 f_0 = fract(p_1);
    vec2 u_1 = f_0 * f_0 * f_0 * (f_0 * (f_0 * 6.0 - 15.0) + 10.0);
    const vec2 _S2 = vec2(1.0, 0.0);
    const vec2 _S3 = vec2(0.0, 1.0);
    const vec2 _S4 = vec2(1.0, 1.0);
    float _S5 = u_1.x;
    return mix(mix(dot(grad2_0(i_0), f_0), dot(grad2_0(i_0 + _S2), f_0 - _S2), _S5), mix(dot(grad2_0(i_0 + _S3), f_0 - _S3), dot(grad2_0(i_0 + _S4), f_0 - _S4), _S5), u_1.y) * 0.70709997415542603 + 0.5;
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float n_0 = perlin2_0((2.0 * fragCoord_0 - res_0) / res_0.y * 3.0 + vec2(time_1 * 0.15000000596046448, 0.0));
    float _S6 = n_0 * 10.0;
    float lw_0 = (fwidth((_S6)));
    return vec4(gammaOut_0(mix(vec3(n_0, n_0, n_0), mix(vec3(0.079999998211860657, 0.11999999731779099, 0.30000001192092896), vec3(0.94999998807907104, 0.75, 0.34999999403953552), vec3(smoothstep(0.25, 0.75, n_0))), vec3(0.64999997615814209)) * smoothstep(0.0, lw_0 * 1.5, abs(fract(_S6) - 0.5) - 0.46000000834465027 + lw_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S7 = gl_FragCoord.x;
    float _S8;
    if((u_0.flipY_0) > 0.5)
    {
        _S8 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S8 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S7, _S8), u_0.resolution_0, u_0.time_0);
    return;
}

