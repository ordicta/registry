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
float bayer2_0(vec2 a_0)
{
    vec2 _S1 = floor(a_0);
    float _S2 = _S1.y;
    return fract(_S1.x * 0.5 + _S2 * _S2 * 0.75);
}

float bayer8_0(vec2 a_1)
{
    return (bayer2_0(0.25 * a_1) * 0.25 + bayer2_0(0.5 * a_1)) * 0.25 + bayer2_0(a_1);
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = fragCoord_0 / res_0;
    return vec4(mix(vec3(0.079999998211860657, 0.059999998658895493, 0.15999999642372131), vec3(0.98000001907348633, 0.75, 0.44999998807907104), vec3(floor((0.5 + 0.5 * sin(uv_0.x * 3.0 + time_1 * 0.60000002384185791) * cos(uv_0.y * 2.0 - time_1 * 0.40000000596046448)) * 3.0 + bayer8_0(floor(fragCoord_0 / 2.0))) / 3.0)), 1.0);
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

