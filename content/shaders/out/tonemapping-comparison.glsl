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

float saturate_1(float x_1)
{
    return clamp(x_1, 0.0, 1.0);
}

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

vec3 rainbow_0(float t_1)
{
    const vec3 _S8 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S8, _S8, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec3 hdrScene_0(vec2 p_4, float t_2)
{
    vec3 rd_0 = normalize(vec3(p_4, 1.3999999761581421));
    float sd_0 = dot(rd_0, normalize(vec3(0.30000001192092896 * sin(t_2 * 0.20000000298023224), 0.25, 1.0)));
    vec3 col_0 = mix(vec3(0.89999997615814209, 0.69999998807907104, 0.5), vec3(0.15000000596046448, 0.34999999403953552, 0.89999997615814209), vec3(saturate_1(rd_0.y * 1.5 + 0.20000000298023224))) * 0.80000001192092896 + vec3(1.0, 0.85000002384185791, 0.60000002384185791) * pow(saturate_1(sd_0), 32.0) * 4.0 + vec3(40.0, 36.0, 28.0) * smoothstep(0.99849998950958252, 0.99919998645782471, sd_0);
    float _S9 = p_4.y;
    vec3 col_1;
    if(_S9 < -0.25)
    {
        float z_0 = 0.40000000596046448 / (- _S9 + 0.0010000000474974513);
        col_1 = mix(vec3(0.25, 0.18000000715255737, 0.10000000149011612), vec3(0.60000002384185791, 0.5, 0.30000001192092896), vec3(fbm_0(vec2(p_4.x * z_0, z_0) * 1.5))) * 1.2000000476837158;
    }
    else
    {
        col_1 = col_0;
    }
    int i_2 = 0;
    for(;;)
    {
        if(i_2 < 4)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_2);
        vec3 _S10 = mix(col_1, rainbow_0(fi_0 * 0.20000000298023224 + 0.05000000074505806) * (2.0 + fi_0 * 6.0), vec3(smoothstep(0.019999999552965164, -0.019999999552965164, length((p_4 - vec2(-1.2000000476837158 + fi_0 * 0.80000001192092896, -0.05000000074505806 + 0.10000000149011612 * sin(fi_0 * 2.0))) / vec2(0.2199999988079071, 0.30000001192092896)) - 1.0)));
        i_2 = i_2 + 1;
        col_1 = _S10;
    }
    return col_1;
}

vec3 acesFit_0(vec3 x_2)
{
    return saturate_0(x_2 * (2.5099999904632568 * x_2 + 0.029999999329447746) / (x_2 * (2.4300000667572021 * x_2 + 0.5899999737739563) + 0.14000000059604645));
}

vec3 agxLike_0(vec3 c_2)
{
    vec3 v_0 = clamp((log2(max(c_2, vec3(9.99999997475242708e-07))) + 12.470000267028809) / 16.5, vec3(0.0), vec3(1.0));
    vec3 s_3 = v_0 * v_0 * (3.0 - 2.0 * v_0);
    return pow(s_3 * s_3 * (3.0 - 2.0 * s_3) * 0.5 + s_3 * 0.5, vec3(2.2000000476837158, 2.2000000476837158, 2.2000000476837158));
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float _S11 = fragCoord_0.x;
    float _S12 = res_0.x;
    float panel_0 = floor(_S11 / _S12 * 4.0);
    vec3 _S13 = hdrScene_0((2.0 * fragCoord_0 - res_0) / res_0.y, time_1);
    vec3 col_2;
    if(panel_0 < 0.5)
    {
        col_2 = saturate_0(_S13);
    }
    else
    {
        if(panel_0 < 1.5)
        {
            col_2 = _S13 / (1.0 + _S13);
        }
        else
        {
            if(panel_0 < 2.5)
            {
                col_2 = acesFit_0(_S13);
            }
            else
            {
                col_2 = agxLike_0(_S13 * 1.5);
            }
        }
    }
    vec3 _S14 = gammaOut_0(col_2);
    bool _S15;
    if((min(fract(_S11 / _S12 * 4.0), 1.0 - fract(_S11 / _S12 * 4.0)) * _S12 / 4.0) < 1.0)
    {
        _S15 = panel_0 > 0.5;
    }
    else
    {
        _S15 = false;
    }
    vec3 outc_0;
    if(_S15)
    {
        outc_0 = vec3(0.019999999552965164, 0.019999999552965164, 0.019999999552965164);
    }
    else
    {
        outc_0 = _S14;
    }
    return vec4(outc_0, 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S16 = gl_FragCoord.x;
    float _S17;
    if((u_0.flipY_0) > 0.5)
    {
        _S17 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S17 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S16, _S17), u_0.resolution_0, u_0.time_0);
    return;
}

