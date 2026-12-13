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
vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

vec3 palette_0(float t_0, vec3 a_1, vec3 b_0, vec3 c_1, vec3 d_0)
{
    return a_1 + b_0 * cos(6.2831854820251465 * (c_1 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S3 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S3, _S3, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = rot_0((2.0 * fragCoord_0 - res_0) / res_0.y, time_1 * 0.20000000298023224);
    float r_0 = length(uv_0);
    float z_0 = 0.40000000596046448 / r_0 + time_1 * 0.80000001192092896;
    return vec4(rainbow_0(z_0 * 0.10000000149011612) * (0.60000002384185791 + 0.40000000596046448 * ((step(0.5, fract(z_0)) * 2.0 - 1.0) * (step(0.5, fract((atan((uv_0.y),(uv_0.x))) / 6.2831854820251465 * 8.0)) * 2.0 - 1.0))) * smoothstep(0.0, 0.60000002384185791, r_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S4 = gl_FragCoord.x;
    float _S5;
    if((u_0.flipY_0) > 0.5)
    {
        _S5 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S5 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S4, _S5), u_0.resolution_0, u_0.time_0);
    return;
}

