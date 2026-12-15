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

float gust_0(vec2 p_4, float t_0)
{
    return sin(p_4.x * 0.80000001192092896 + p_4.y * 0.5 - t_0 * 2.2000000476837158) * 0.5 + (fbm_0(p_4 * 0.34999999403953552 - vec2(t_0 * 0.5, 0.0)) - 0.5) * 1.2000000476837158;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec3 col_0;
    vec3 col_1;
    int k_0;
    bool _S8;
    vec2 uv_0 = fragCoord_0 / res_0;
    float _S9 = uv_0.y;
    vec3 col_2 = mix(vec3(0.11999999731779099, 0.2800000011920929, 0.079999998211860657), mix(vec3(0.75, 0.85000002384185791, 0.69999998807907104), vec3(0.44999998807907104, 0.69999998807907104, 0.94999998807907104), vec3(_S9)), vec3(smoothstep(0.55000001192092896, 1.0, _S9)));
    int layer_0 = 0;
    for(;;)
    {
        if(layer_0 < 5)
        {
        }
        else
        {
            break;
        }
        float fl_0 = float(layer_0);
        float scale_0 = 0.045000001788139343 + fl_0 * 0.02500000037252903;
        float _S10 = 0.62000000476837158 - fl_0 * 0.10999999940395355;
        float cells_0 = 1.0 / scale_0;
        float _S11 = uv_0.x;
        float _S12 = _S11 * cells_0 * 1.6000000238418579;
        col_1 = col_2;
        k_0 = -2;
        for(;;)
        {
            if(k_0 <= 2)
            {
            }
            else
            {
                break;
            }
            float cx_0 = floor(_S12) + float(k_0);
            float h2_0 = hash21_0(vec2(cx_0, fl_0 + 10.0));
            float bx_0 = (cx_0 + hash21_0(vec2(cx_0, fl_0))) / (cells_0 * 1.6000000238418579);
            float hrel_0 = (_S9 - _S10) / ((0.11999999731779099 + 0.10000000149011612 * h2_0) * (0.60000002384185791 + fl_0 * 0.25));
            if(hrel_0 < 0.0)
            {
                _S8 = true;
            }
            else
            {
                _S8 = hrel_0 > 1.0;
            }
            if(_S8)
            {
                k_0 = k_0 + 1;
                continue;
            }
            float width_0 = scale_0 * 0.15999999642372131 * (1.0 - hrel_0) + 0.00079999997979030013;
            float _S13 = abs(_S11 - bx_0 - gust_0(vec2(bx_0 * 6.0, fl_0), time_1) * 0.059999998658895493 * (0.5 + fl_0 * 0.20000000298023224) * hrel_0 * hrel_0 - (h2_0 - 0.5) * 0.029999999329447746 * hrel_0);
            if(_S13 < width_0)
            {
                col_0 = mix(vec3(0.15000000596046448, 0.34999999403953552, 0.079999998211860657), vec3(0.55000001192092896, 0.75, 0.20000000298023224), vec3(h2_0)) * (0.55000001192092896 + 0.44999998807907104 * hrel_0) * (0.60000002384185791 + 0.10000000149011612 * fl_0) + vec3(0.10000000149011612, 0.11999999731779099, 0.019999999552965164) * smoothstep(width_0 * 0.5, 0.0, _S13) * hrel_0;
            }
            else
            {
                col_0 = col_1;
            }
            col_1 = col_0;
            k_0 = k_0 + 1;
        }
        int _S14 = layer_0 + 1;
        col_2 = col_1;
        layer_0 = _S14;
    }
    k_0 = 0;
    for(;;)
    {
        if(k_0 < 4)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(k_0);
        float sx_0 = 0.15000000596046448 + fi_0 * 0.23999999463558197 + 0.029999999329447746 * sin(fi_0 * 5.0);
        float wind_0 = gust_0(vec2(sx_0 * 6.0, 3.0), time_1 + fi_0) * 0.05000000074505806;
        float hrel_1 = (_S9 - 0.11999999731779099) / 0.44999998807907104;
        if(hrel_1 > 0.0)
        {
            _S8 = hrel_1 < 1.0;
        }
        else
        {
            _S8 = false;
        }
        bool _S15;
        if(_S8)
        {
            _S15 = (abs(uv_0.x - sx_0 - wind_0 * hrel_1 * hrel_1)) < 0.0040000001899898052;
        }
        else
        {
            _S15 = false;
        }
        if(_S15)
        {
            col_0 = vec3(0.20000000298023224, 0.34999999403953552, 0.10000000149011612);
        }
        else
        {
            col_0 = col_2;
        }
        col_1 = col_0;
        int j_0 = 0;
        for(;;)
        {
            if(j_0 < 5)
            {
            }
            else
            {
                break;
            }
            float fj_0 = float(j_0);
            float ly_0 = 0.30000001192092896 + fj_0 * 0.059999998658895493;
            float side_0;
            if((j_0 % 2) == 0)
            {
                side_0 = 1.0;
            }
            else
            {
                side_0 = -1.0;
            }
            float hr_0 = (ly_0 - 0.11999999731779099) / 0.44999998807907104;
            vec2 q_2 = rot_0(uv_0 - vec2(sx_0 + wind_0 * hr_0 * hr_0 + side_0 * 0.045000001788139343, ly_0 + 0.019999999552965164 * sin(time_1 * 2.0 + fj_0 + fi_0)), side_0 * (0.60000002384185791 + 0.30000001192092896 * sin(time_1 * 1.5 + fj_0)) + wind_0 * 3.0);
            q_2[0] = q_2[0] * 0.55000001192092896;
            if((length(q_2 * vec2(1.0, 2.2000000476837158)) - 0.035000000149011612) < 0.0)
            {
                col_1 = mix(vec3(0.25, 0.5, 0.11999999731779099), vec3(0.44999998807907104, 0.64999997615814209, 0.18000000715255737), vec3(fj_0 / 5.0));
            }
            j_0 = j_0 + 1;
        }
        int _S16 = k_0 + 1;
        col_2 = col_1;
        k_0 = _S16;
    }
    return vec4(col_2, 1.0);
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

