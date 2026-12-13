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
vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = fragCoord_0 / res_0.y * 4.0;
    float _S1 = uv_0.x;
    float _S2 = uv_0.y;
    const vec3 _S3 = vec3(0.5, 0.5, 0.5);
    return vec4(palette_0((sin(_S1 + time_1) + sin(_S2 * 0.80000001192092896 + time_1 * 1.2999999523162842) + sin((_S1 + _S2) * 0.69999998807907104 + time_1 * 0.69999998807907104) + sin(length(uv_0 - vec2(2.0 + sin(time_1 * 0.5) * 2.0, 2.0 + cos(time_1 * 0.30000001192092896) * 2.0)) * 2.0 - time_1)) * 0.25, _S3, _S3, vec3(1.0, 0.69999998807907104, 0.40000000596046448), vec3(0.0, 0.15000000596046448, 0.20000000298023224)), 1.0);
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

