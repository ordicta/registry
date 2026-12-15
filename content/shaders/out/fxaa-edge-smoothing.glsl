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
vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

vec3 aaScene_0(vec2 frag_0, vec2 res_0, float t_0)
{
    vec2 p_1 = (2.0 * frag_0 - res_0) / res_0.y;
    vec2 q_0 = rot_0(p_1 - vec2(0.0, 0.15000000596046448), t_0 * 0.25);
    float _S3 = q_0.y;
    vec2 q2_0 = rot_0(p_1 - vec2(0.75, 0.25), - t_0 * 0.20000000298023224);
    vec3 _S4 = mix(mix(vec3(0.92000001668930054, 0.89999997615814209, 0.85000002384185791), mix(vec3(0.10000000149011612, 0.11999999731779099, 0.20000000298023224), vec3(0.94999998807907104, 0.44999998807907104, 0.15000000596046448), vec3(step(0.0, sin(q_0.x * 38.0 / (1.0 + 0.60000002384185791 * _S3 * _S3 + 0.30000001192092896))))), vec3(smoothstep(0.0030000000260770321, -0.0030000000260770321, length(p_1 - vec2(-0.69999998807907104, 0.20000000298023224)) - 0.44999998807907104))), vec3(0.10000000149011612, 0.44999998807907104, 0.60000002384185791), vec3(smoothstep(0.0030000000260770321, -0.0030000000260770321, length(q2_0) - 0.30000001192092896 - 0.14000000059604645 * cos((atan((q2_0.y),(q2_0.x))) * 5.0))));
    float _S5 = p_1.y;
    vec3 col_0;
    if(_S5 < -0.34999999403953552)
    {
        float z_0 = 1.0 / (- _S5 + 0.019999999552965164);
        col_0 = mix(vec3(0.15000000596046448, 0.15000000596046448, 0.18000000715255737), vec3(0.85000002384185791, 0.81999999284744263, 0.75), vec3(modf1_0(floor(p_1.x * z_0 * 1.2000000476837158) + floor(z_0 * 0.80000001192092896 + t_0 * 0.30000001192092896), 2.0)));
    }
    else
    {
        col_0 = _S4;
    }
    int i_0 = 0;
    for(;;)
    {
        if(i_0 < 6)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        vec3 _S6 = mix(col_0, vec3(0.05000000074505806, 0.05000000074505806, 0.079999998211860657), vec3(smoothstep(0.0030000000260770321, -0.0030000000260770321, abs((p_1.x - (-1.6000000238418579 + fi_0 * 0.62000000476837158)) * 0.89999997615814209 + (_S5 - -0.10000000149011612) * (0.15000000596046448 + fi_0 * 0.11999999731779099)) - 0.0040000001899898052) * step(_S5, 0.0) * step(-0.34999999403953552, _S5)));
        int _S7 = i_0 + 1;
        col_0 = _S6;
        i_0 = _S7;
    }
    return col_0;
}

float lumaOf_0(vec3 c_1)
{
    return dot(c_1, vec3(0.29899999499320984, 0.58700001239776611, 0.11400000005960464));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_1, float time_1)
{
    vec3 rgbM_0 = aaScene_0(fragCoord_0, res_1, time_1);
    float _S8 = fragCoord_0.x;
    float _S9 = res_1.x * 0.5;
    if(_S8 < _S9)
    {
        if((abs(_S8 - _S9)) < 1.5)
        {
            return vec4(1.0, 1.0, 1.0, 1.0);
        }
        return vec4(rgbM_0, 1.0);
    }
    float lM_0 = lumaOf_0(rgbM_0);
    float lNW_0 = lumaOf_0(aaScene_0(fragCoord_0 + vec2(-1.0, 1.0), res_1, time_1));
    float lNE_0 = lumaOf_0(aaScene_0(fragCoord_0 + vec2(1.0, 1.0), res_1, time_1));
    float lSW_0 = lumaOf_0(aaScene_0(fragCoord_0 + vec2(-1.0, -1.0), res_1, time_1));
    float lSE_0 = lumaOf_0(aaScene_0(fragCoord_0 + vec2(1.0, -1.0), res_1, time_1));
    float _S10 = min(lM_0, min(min(lNW_0, lNE_0), min(lSW_0, lSE_0)));
    float _S11 = max(lM_0, max(max(lNW_0, lNE_0), max(lSW_0, lSE_0)));
    vec3 result_0;
    if((_S11 - _S10) >= (max(0.031199999153614044, _S11 * 0.125)))
    {
        vec2 dir_0;
        float _S12 = lNW_0 + lNE_0;
        dir_0[0] = - (_S12 - (lSW_0 + lSE_0));
        dir_0[1] = lNW_0 + lSW_0 - (lNE_0 + lSE_0);
        vec2 _S13 = clamp(dir_0 * (1.0 / (min(abs(dir_0.x), abs(dir_0.y)) + max((_S12 + lSW_0 + lSE_0) * 0.25 * 0.125, 0.0078125))), vec2(-8.0, -8.0), vec2(8.0, 8.0));
        dir_0 = _S13;
        vec3 rgbA_0 = 0.5 * (aaScene_0(fragCoord_0 + _S13 * -0.1666666567325592, res_1, time_1) + aaScene_0(fragCoord_0 + _S13 * 0.16666668653488159, res_1, time_1));
        vec3 rgbB_0 = rgbA_0 * 0.5 + 0.25 * (aaScene_0(fragCoord_0 + _S13 * -0.5, res_1, time_1) + aaScene_0(fragCoord_0 + _S13 * 0.5, res_1, time_1));
        float lB_0 = lumaOf_0(rgbB_0);
        bool _S14;
        if(lB_0 < _S10)
        {
            _S14 = true;
        }
        else
        {
            _S14 = lB_0 > _S11;
        }
        if(_S14)
        {
            result_0 = rgbA_0;
        }
        else
        {
            result_0 = rgbB_0;
        }
    }
    else
    {
        result_0 = rgbM_0;
    }
    if((abs(_S8 - _S9)) < 1.5)
    {
        return vec4(1.0, 1.0, 1.0, 1.0);
    }
    return vec4(result_0, 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S15 = gl_FragCoord.x;
    float _S16;
    if((u_0.flipY_0) > 0.5)
    {
        _S16 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S16 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S15, _S16), u_0.resolution_0, u_0.time_0);
    return;
}

