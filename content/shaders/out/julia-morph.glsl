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

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float esc_0;
    float _S1 = time_1 * 0.20000000298023224;
    vec2 _S2 = 0.78850001096725464 * vec2(cos(_S1), sin(_S1));
    vec2 z_0 = (2.0 * fragCoord_0 - res_0) / res_0.y * 1.2999999523162842;
    int i_0 = 0;
    float n_0 = 0.0;
    for(;;)
    {
        if(i_0 < 120)
        {
        }
        else
        {
            esc_0 = 0.0;
            break;
        }
        float _S3 = z_0.x;
        float _S4 = z_0.y;
        vec2 z_1 = vec2(_S3 * _S3 - _S4 * _S4, 2.0 * _S3 * _S4) + _S2;
        if((dot(z_1, z_1)) > 64.0)
        {
            z_0 = z_1;
            esc_0 = 1.0;
            break;
        }
        float n_1 = n_0 + 1.0;
        int _S5 = i_0 + 1;
        z_0 = z_1;
        i_0 = _S5;
        n_0 = n_1;
    }
    float sn_0 = n_0 - log2(log2(dot(z_0, z_0)));
    vec3 col_0;
    if(esc_0 > 0.5)
    {
        const vec3 _S6 = vec3(0.5, 0.5, 0.5);
        col_0 = palette_0(sn_0 * 0.039999999105930328 + 0.5, _S6, _S6, vec3(1.0, 1.0, 0.5), vec3(0.80000001192092896, 0.89999997615814209, 0.30000001192092896)) * saturate_0(sn_0 * 0.10000000149011612);
    }
    else
    {
        col_0 = vec3(0.019999999552965164, 0.0, 0.05000000074505806);
    }
    return vec4(col_0, 1.0);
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

