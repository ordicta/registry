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

vec2 hash22_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * vec3(0.1031000018119812, 0.10300000011920929, 0.097300000488758087));
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(vec2 p_1)
{
    float _S2 = p_1.x;
    vec3 q_2 = fract(vec3(_S2, p_1.y, _S2) * 0.1031000018119812);
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.x + q_3.y) * q_3.z);
}

float modf1_0(float x_1, float y_0)
{
    return x_1 - y_0 * floor(x_1 / y_0);
}

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S3 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S3, _S3, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec3 behindGlass_0(vec2 p_2, float t_2)
{
    vec3 _S4 = mix(vec3(0.079999998211860657, 0.10000000149011612, 0.20000000298023224), vec3(0.15000000596046448, 0.20000000298023224, 0.34999999403953552), vec3(p_2.y + 0.5));
    int i_0 = 0;
    vec3 col_0 = _S4;
    for(;;)
    {
        if(i_0 < 9)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float d_1 = length((p_2 - vec2(-1.6000000238418579 + modf1_0(fi_0 * 0.40999999642372131, 3.2000000476837158), -0.60000002384185791 + 0.89999997615814209 * hash21_0(vec2(fi_0, 2.0)) + 0.05000000074505806 * sin(t_2 + fi_0))) * vec2(1.0, 1.2999999523162842));
        vec3 col_1 = col_0 + rainbow_0(fi_0 * 0.10999999940395355 + 0.55000001192092896) * 0.019999999552965164 / (d_1 * d_1 + 0.0099999997764825821);
        i_0 = i_0 + 1;
        col_0 = col_1;
    }
    return col_0 + step(0.69999998807907104, hash21_0(floor(p_2 * 3.0))) * 0.079999998211860657;
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S5 = max(c_1, vec3(0.0));
    return _S5 / (1.0 + _S5);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float mask_0;
    int x_2;
    bool _S6;
    vec2 p_3 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec2 uv_0 = p_3 * 5.0;
    const vec2 _S7 = vec2(0.0, 0.0);
    vec2 _S8 = floor(uv_0);
    vec2 _S9 = fract(uv_0);
    float mask_1 = 0.0;
    vec2 drop_0 = _S7;
    int y_1 = -1;
    for(;;)
    {
        if(y_1 <= 1)
        {
        }
        else
        {
            break;
        }
        mask_0 = mask_1;
        vec2 drop_1 = drop_0;
        x_2 = -1;
        for(;;)
        {
            if(x_2 <= 1)
            {
            }
            else
            {
                break;
            }
            vec2 g_0 = vec2(float(x_2), float(y_1));
            vec2 _S10 = _S8 + g_0;
            float present_0 = step(0.44999998807907104, hash21_0(_S10 + 5.0));
            float r_0 = 0.2199999988079071 + 0.15999999642372131 * hash21_0(_S10 + 9.0);
            vec2 dv_0 = _S9 - (g_0 + hash22_0(_S10));
            if((length(dv_0 * vec2(1.0, 0.89999997615814209))) < r_0)
            {
                _S6 = present_0 > 0.5;
            }
            else
            {
                _S6 = false;
            }
            if(_S6)
            {
                vec2 _S11 = dv_0 / r_0;
                mask_0 = 1.0;
                drop_1 = _S11;
            }
            x_2 = x_2 + 1;
        }
        int _S12 = y_1 + 1;
        mask_1 = mask_0;
        drop_0 = drop_1;
        y_1 = _S12;
    }
    x_2 = 0;
    for(;;)
    {
        if(x_2 < 4)
        {
        }
        else
        {
            break;
        }
        float fi_1 = float(x_2);
        float sx_0 = -1.5 + fi_1 * 0.89999997615814209 + 0.20000000298023224 * hash21_0(vec2(fi_1, 4.0));
        float sy_0 = 1.2000000476837158 - modf1_0(time_1 * (0.25 + 0.15000000596046448 * fi_1) + fi_1 * 0.69999998807907104, 2.4000000953674316);
        vec2 dv_1 = (p_3 - vec2(sx_0 + 0.029999999329447746 * sin(sy_0 * 9.0 + fi_1), sy_0)) * vec2(1.0, 0.80000001192092896);
        if((length(dv_1)) < 0.070000000298023224)
        {
            vec2 _S13 = dv_1 / 0.070000000298023224;
            mask_0 = 1.0;
            drop_0 = _S13;
        }
        else
        {
            mask_0 = mask_1;
        }
        float _S14 = p_3.y;
        if((abs(p_3.x - sx_0 - 0.029999999329447746 * sin(_S14 * 9.0 + fi_1))) < 0.012000000104308128)
        {
            _S6 = _S14 > sy_0;
        }
        else
        {
            _S6 = false;
        }
        bool _S15;
        if(_S6)
        {
            _S15 = (hash21_0(vec2(floor(_S14 * 25.0), fi_1))) > 0.55000001192092896;
        }
        else
        {
            _S15 = false;
        }
        bool _S16;
        if(_S15)
        {
            _S16 = (length(p_3 - vec2(sx_0, sy_0))) < 0.60000002384185791;
        }
        else
        {
            _S16 = false;
        }
        if(_S16)
        {
            mask_1 = max(mask_0, 0.60000002384185791);
        }
        else
        {
            mask_1 = mask_0;
        }
        x_2 = x_2 + 1;
    }
    vec3 col_2;
    if(mask_1 > 0.89999997615814209)
    {
        col_2 = behindGlass_0(p_3 + - drop_0 * 0.34999999403953552 - drop_0 * 0.10000000149011612, time_1) * 1.1000000238418579 * (1.0 - smoothstep(0.75, 1.0, length(drop_0)) * 0.34999999403953552) + smoothstep(0.5, 0.0, length(drop_0 - vec2(-0.30000001192092896, 0.34999999403953552))) * 0.25;
    }
    else
    {
        if(mask_1 > 0.5)
        {
            col_2 = behindGlass_0(p_3 - vec2(0.0, 0.029999999329447746), time_1) * 1.0499999523162842;
        }
        else
        {
            const vec3 _S17 = vec3(0.0, 0.0, 0.0);
            x_2 = 0;
            col_2 = _S17;
            for(;;)
            {
                if(x_2 < 6)
                {
                }
                else
                {
                    break;
                }
                float a_1 = float(x_2) * 6.2831854820251465 / 6.0;
                vec3 sum_0 = col_2 + behindGlass_0(p_3 + vec2(cos(a_1), sin(a_1)) * 0.02500000037252903, time_1);
                x_2 = x_2 + 1;
                col_2 = sum_0;
            }
            col_2 = col_2 / 6.0 * 0.85000002384185791;
        }
    }
    return vec4(gammaOut_0(tonemap_0(col_2)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S18 = gl_FragCoord.x;
    float _S19;
    if((u_0.flipY_0) > 0.5)
    {
        _S19 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S19 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S18, _S19), u_0.resolution_0, u_0.time_0);
    return;
}

