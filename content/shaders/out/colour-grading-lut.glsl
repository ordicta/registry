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

float sdBox3_0(vec3 p_4, vec3 b_0)
{
    vec3 q_2 = abs(p_4) - b_0;
    return length(max(q_2, vec3(0.0))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0);
}

vec3 gradeScene_0(vec2 p_5, float t_0)
{
    vec3 rd_0 = normalize(vec3(p_5, 1.5));
    vec3 col_0 = mix(vec3(0.75, 0.80000001192092896, 0.85000002384185791), vec3(0.25, 0.44999998807907104, 0.80000001192092896), vec3(saturate_1(rd_0.y * 2.0))) + vec3(1.0, 0.89999997615814209, 0.69999998807907104) * pow(saturate_1(dot(rd_0, normalize(vec3(-0.40000000596046448, 0.30000001192092896, 1.0)))), 80.0) * 0.80000001192092896;
    float _S8 = p_5.x;
    float near_0 = 0.10000000149011612 * sin(_S8 * 1.2999999523162842 + t_0 * 0.10000000149011612) - 0.25;
    float _S9 = p_5.y;
    vec3 col_1;
    if(_S9 < (0.11999999731779099 * sin(_S8 * 2.0 + 1.0) + 0.05000000074505806 * sin(_S8 * 5.3000001907348633) + 0.10000000149011612))
    {
        col_1 = mix(vec3(0.34999999403953552, 0.44999998807907104, 0.40000000596046448), vec3(0.5, 0.55000001192092896, 0.5), vec3(fbm_0(vec2(_S8 * 3.0, _S9 * 6.0))));
    }
    else
    {
        col_1 = col_0;
    }
    if(_S9 < near_0)
    {
        col_1 = mix(vec3(0.15000000596046448, 0.34999999403953552, 0.11999999731779099), vec3(0.40000000596046448, 0.5, 0.20000000298023224), vec3(fbm_0(vec2(_S8 * 4.0, _S9 * 8.0))));
    }
    else
    {
    }
    vec2 q_3 = p_5 - vec2(0.60000002384185791, -0.05000000074505806);
    float house_0 = sdBox3_0(vec3(q_3 - vec2(0.0, -0.11999999731779099), 0.0), vec3(0.25, 0.15000000596046448, 1.0));
    float _S10 = abs(q_3.x);
    float _S11 = q_3.y;
    bool _S12;
    if((_S10 + (_S11 - 0.029999999329447746) * 1.2000000476837158 - 0.25) < 0.0)
    {
        _S12 = _S11 > 0.0;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3(0.55000001192092896, 0.15000000596046448, 0.10000000149011612);
    }
    else
    {
    }
    if(house_0 < 0.0)
    {
        col_1 = vec3(0.85000002384185791, 0.80000001192092896, 0.64999997615814209);
    }
    else
    {
    }
    if(_S10 < 0.05000000074505806)
    {
        _S12 = _S11 < -0.11999999731779099;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = _S11 > -0.27000001072883606;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3(0.30000001192092896, 0.18000000715255737, 0.10000000149011612);
    }
    else
    {
    }
    vec2 tc_0 = p_5 - vec2(-0.80000001192092896, -0.10000000149011612);
    if((abs(tc_0.x)) < 0.029999999329447746)
    {
        _S12 = (tc_0.y) < 0.0;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = (tc_0.y) > -0.25;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3(0.30000001192092896, 0.20000000298023224, 0.11999999731779099);
    }
    else
    {
    }
    if((length((tc_0 - vec2(0.0, 0.079999998211860657)) * vec2(1.0, 0.80000001192092896)) - 0.20000000298023224 - 0.029999999329447746 * fbm_0(tc_0 * 10.0)) < 0.0)
    {
        col_1 = vec3(0.11999999731779099, 0.37999999523162842, 0.15000000596046448);
    }
    else
    {
    }
    return col_1;
}

vec3 warmGrade_0(vec3 c_1)
{
    return saturate_0(c_1 * vec3(1.1499999761581421, 0.98000001907348633, 0.77999997138977051) + vec3(0.059999998658895493, 0.019999999552965164, -0.019999999552965164) * (1.0 - dot(c_1, vec3(0.30000001192092896, 0.5899999737739563, 0.10999999940395355))));
}

vec3 tealOrange_0(vec3 c_2)
{
    const vec3 _S13 = vec3(0.30000001192092896, 0.5899999737739563, 0.10999999940395355);
    float l_0 = dot(c_2, _S13);
    vec3 g_0 = c_2 + vec3(0.0, 0.11999999731779099, 0.15999999642372131) * (1.0 - l_0) + vec3(0.15999999642372131, 0.059999998658895493, -0.10000000149011612) * l_0;
    float lg_0 = dot(g_0, _S13);
    return saturate_0(mix(vec3(lg_0, lg_0, lg_0), g_0, vec3(1.2000000476837158)));
}

vec3 fadedFilm_0(vec3 c_3)
{
    float l_1 = dot(c_3, vec3(0.30000001192092896, 0.5899999737739563, 0.10999999940395355));
    return saturate_0(mix(vec3(l_1, l_1, l_1), c_3, vec3(0.55000001192092896)) * 0.75 + 0.15999999642372131 + vec3(0.019999999552965164, 0.0099999997764825821, 0.029999999329447746));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec3 c_4 = gradeScene_0((2.0 * fragCoord_0 - res_0) / res_0.y, time_1);
    float _S14 = fragCoord_0.x;
    float _S15 = res_0.x;
    float panel_0 = floor(_S14 / _S15 * 4.0);
    vec3 g_1;
    if(panel_0 < 0.5)
    {
        g_1 = c_4;
    }
    else
    {
        if(panel_0 < 1.5)
        {
            g_1 = warmGrade_0(c_4);
        }
        else
        {
            if(panel_0 < 2.5)
            {
                g_1 = tealOrange_0(c_4);
            }
            else
            {
                g_1 = fadedFilm_0(c_4);
            }
        }
    }
    bool _S16;
    if((min(fract(_S14 / _S15 * 4.0), 1.0 - fract(_S14 / _S15 * 4.0)) * _S15 / 4.0) < 1.0)
    {
        _S16 = panel_0 > 0.5;
    }
    else
    {
        _S16 = false;
    }
    if(_S16)
    {
        g_1 = vec3(0.019999999552965164, 0.019999999552965164, 0.019999999552965164);
    }
    else
    {
    }
    return vec4(g_1, 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S17 = gl_FragCoord.x;
    float _S18;
    if((u_0.flipY_0) > 0.5)
    {
        _S18 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S18 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S17, _S18), u_0.resolution_0, u_0.time_0);
    return;
}

