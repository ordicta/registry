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
    vec2 _S1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    int i_0 = 0;
    float h_0 = 0.0;
    for(;;)
    {
        if(i_0 < 3)
        {
        }
        else
        {
            break;
        }
        float a_0 = float(i_0) * 6.2831854820251465 / 3.0 + time_1 * 0.10000000149011612;
        float d_0 = length(_S1 - 0.60000002384185791 * vec2(cos(a_0), sin(a_0)));
        float h_1 = h_0 + sin(d_0 * 30.0 - time_1 * 4.0) / (1.0 + d_0 * 4.0);
        i_0 = i_0 + 1;
        h_0 = h_1;
    }
    return vec4(mix(vec3(0.019999999552965164, 0.10000000149011612, 0.20000000298023224), vec3(0.40000000596046448, 0.85000002384185791, 1.0), vec3(saturate_0(h_0 * 0.5 + 0.5))) + pow(saturate_0(h_0), 4.0) * 0.5, 1.0);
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

