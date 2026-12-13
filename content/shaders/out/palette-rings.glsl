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

vec3 rainbow_0(float t_1)
{
    const vec3 _S1 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S1, _S1, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float d_1 = length((2.0 * fragCoord_0 - res_0) / res_0.y);
    return vec4(rainbow_0(d_1 * 0.80000001192092896 - time_1 * 0.15000000596046448) * (0.75 + 0.25 * sin(18.0 * d_1 - time_1 * 3.0)) * smoothstep(1.7999999523162842, 0.20000000298023224, d_1), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S2 = gl_FragCoord.x;
    float _S3;
    if((u_0.flipY_0) > 0.5)
    {
        _S3 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S3 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S2, _S3), u_0.resolution_0, u_0.time_0);
    return;
}

