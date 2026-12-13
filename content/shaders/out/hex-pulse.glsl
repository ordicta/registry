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
vec2 modf2_0(vec2 x_0, vec2 y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S1 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S1, _S1, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y * 5.0;
    const vec2 r_0 = vec2(1.0, 1.7320507764816284);
    const vec2 h_0 = r_0 * 0.5;
    vec2 a_1 = modf2_0(uv_0, r_0) - h_0;
    vec2 b_1 = modf2_0(uv_0 - h_0, r_0) - h_0;
    vec2 gv_0;
    if((dot(a_1, a_1)) < (dot(b_1, b_1)))
    {
        gv_0 = a_1;
    }
    else
    {
        gv_0 = b_1;
    }
    vec2 ag_0 = abs(gv_0);
    float _S2 = length(uv_0 - gv_0);
    float pulse_0 = 0.5 + 0.5 * sin(_S2 * 1.2000000476837158 - time_1 * 3.0);
    return vec4(mix(vec3(0.019999999552965164, 0.029999999329447746, 0.059999998658895493), rainbow_0(_S2 * 0.05000000074505806 + 0.5) * (0.20000000298023224 + 0.80000001192092896 * pulse_0 * pulse_0), vec3(smoothstep(0.5, 0.44999998807907104, max(dot(ag_0, normalize(r_0)), ag_0.x)))), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S3 = gl_FragCoord.x;
    float _S4;
    if((u_0.flipY_0) > 0.5)
    {
        _S4 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S4 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S3, _S4), u_0.resolution_0, u_0.time_0);
    return;
}

