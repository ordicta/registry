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
float saturate_0(float x_0)
{
    return clamp(x_0, 0.0, 1.0);
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float _S1 = res_0.y;
    vec2 _S2 = (2.0 * fragCoord_0 - res_0) / _S1;
    int i_0 = 0;
    float f_0 = 0.0;
    for(;;)
    {
        if(i_0 < 7)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float r_0 = 0.11999999731779099 + 0.05000000074505806 * sin(fi_0 * 1.7000000476837158);
        vec2 _S3 = _S2 - vec2(sin(fi_0 * 2.0999999046325684) * 0.60000002384185791, sin(time_1 * (0.30000001192092896 + fi_0 * 0.070000000298023224) + fi_0) * 0.80000001192092896);
        float f_1 = f_0 + r_0 * r_0 / dot(_S3, _S3);
        i_0 = i_0 + 1;
        f_0 = f_1;
    }
    return vec4(mix(mix(vec3(0.20000000298023224, 0.019999999552965164, 0.10000000149011612), vec3(0.05000000074505806, 0.0, 0.15000000596046448), vec3(fragCoord_0.y / _S1)), mix(vec3(1.0, 0.34999999403953552, 0.10000000149011612), vec3(1.0, 0.80000001192092896, 0.20000000298023224), vec3(saturate_0(f_0 - 1.0))), vec3(smoothstep(0.94999998807907104, 1.0499999523162842, f_0))) + vec3(0.60000002384185791, 0.15000000596046448, 0.05000000074505806) * smoothstep(0.40000000596046448, 1.0, f_0) * 0.30000001192092896, 1.0);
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

