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
float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_1)
{
    vec2 i_0 = floor(p_1);
    vec2 f_0 = fract(p_1);
    vec2 u_1 = f_0 * f_0 * (3.0 - 2.0 * f_0);
    float _S2 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2(1.0, 0.0)), _S2), mix(hash21_0(i_0 + vec2(0.0, 1.0)), hash21_0(i_0 + vec2(1.0, 1.0)), _S2), u_1.y);
}

vec2 rot_0(vec2 p_2, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S3 = p_2.x;
    float _S4 = p_2.y;
    return vec2(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

float fbm_0(vec2 p_3)
{
    vec2 _S5 = p_3;
    int i_1 = 0;
    float a_1 = 0.5;
    float s_1 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        vec2 _S6 = rot_0(_S5, 0.5) * 2.0199999809265137 + 17.0;
        float a_2 = a_1 * 0.5;
        int _S7 = i_1 + 1;
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

vec3 palette_0(float t_0, vec3 a_3, vec3 b_0, vec3 c_1, vec3 d_0)
{
    return a_3 + b_0 * cos(6.2831854820251465 * (c_1 * t_0 + d_0));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 _S8 = fragCoord_0 / res_0.y * 2.0;
    int i_2 = 0;
    vec2 p_4 = _S8;
    float acc_0 = 0.0;
    for(;;)
    {
        if(i_2 < 12)
        {
        }
        else
        {
            break;
        }
        float a_4 = fbm_0(p_4 * 1.5 + vec2(0.0, time_1 * 0.05000000074505806)) * 6.2831854820251465 * 2.0;
        vec2 p_5 = p_4 - vec2(cos(a_4), sin(a_4)) * 0.012000000104308128;
        float acc_1 = acc_0 + (0.5 + 0.5 * sin(hash21_0(floor(p_5 * 60.0)) * 6.2831854820251465 + time_1));
        i_2 = i_2 + 1;
        p_4 = p_5;
        acc_0 = acc_1;
    }
    float acc_2 = acc_0 / 12.0;
    const vec3 _S9 = vec3(0.5, 0.5, 0.5);
    return vec4(palette_0(acc_2 * 0.80000001192092896 + fbm_0(p_4) * 0.40000000596046448, _S9, _S9, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.10000000149011612, 0.20000000298023224)) * (0.40000000596046448 + acc_2), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S10 = gl_FragCoord.x;
    float _S11;
    if((u_0.flipY_0) > 0.5)
    {
        _S11 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S11 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S10, _S11), u_0.resolution_0, u_0.time_0);
    return;
}

