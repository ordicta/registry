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

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float mapG_0(vec3 p_1)
{
    return (abs(dot(sin(p_1), cos(p_1.yzx))) - 0.20000000298023224) * 0.5;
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

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec3 ro_0 = vec3(0.0, 0.0, time_1 * 0.80000001192092896);
    vec3 _S4 = normalize(vec3((2.0 * fragCoord_0 - res_0) / res_0.y, 1.2999999523162842));
    vec3 rd_0 = _S4;
    rd_0.xy = rot_0(_S4.xy, time_1 * 0.10000000149011612);
    int i_0 = 0;
    float t_2 = 0.0;
    for(;;)
    {
        if(i_0 < 100)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float d_1 = mapG_0(ro_0 + rd_0 * t_2);
        if(d_1 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float t_3 = t_2 + d_1;
        if(t_3 > 20.0)
        {
            hit_0 = 0.0;
            t_2 = t_3;
            break;
        }
        i_0 = i_0 + 1;
        t_2 = t_3;
    }
    const vec3 _S5 = vec3(0.019999999552965164, 0.019999999552965164, 0.05000000074505806);
    vec3 col_0;
    if(hit_0 > 0.5)
    {
        vec3 p_2 = ro_0 + rd_0 * t_2;
        const vec3 _S6 = vec3(0.0020000000949949026, 0.0, 0.0);
        const vec3 _S7 = vec3(0.0, 0.0020000000949949026, 0.0);
        const vec3 _S8 = vec3(0.0, 0.0, 0.0020000000949949026);
        col_0 = mix(rainbow_0(p_2.z * 0.05000000074505806 + 0.30000001192092896) * (0.5 + 0.5 * dot(normalize(vec3(mapG_0(p_2 + _S6) - mapG_0(p_2 - _S6), mapG_0(p_2 + _S7) - mapG_0(p_2 - _S7), mapG_0(p_2 + _S8) - mapG_0(p_2 - _S8))), normalize(vec3(0.30000001192092896, 0.80000001192092896, -0.5)))), _S5, vec3(1.0 - exp(-0.11999999731779099 * t_2)));
    }
    else
    {
        col_0 = _S5;
    }
    return vec4(gammaOut_0(col_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S9 = gl_FragCoord.x;
    float _S10;
    if((u_0.flipY_0) > 0.5)
    {
        _S10 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S10 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S9, _S10), u_0.resolution_0, u_0.time_0);
    return;
}

