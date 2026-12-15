#pragma pack_matrix(column_major)
#ifdef SLANG_HLSL_ENABLE_NVAPI
#include "nvHLSLExtns.h"
#endif

#ifndef __DXC_VERSION_MAJOR
// warning X3557: loop doesn't seem to do anything, forcing loop to unroll
#pragma warning(disable : 3557)
#endif

struct Uniforms_0
{
    float2 resolution_0;
    float time_0;
    float flipY_0;
};

cbuffer u_0 : register(b0)
{
    Uniforms_0 u_0;
}
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = frac(float3(_S1, p_0.y, _S1) * 0.1031000018119812f);
    float3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688f);
    return frac((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_1)
{
    float2 i_0 = floor(p_1);
    float2 f_0 = frac(p_1);
    float2 u_1 = f_0 * f_0 * (3.0f - 2.0f * f_0);
    float _S2 = u_1.x;
    return lerp(lerp(hash21_0(i_0), hash21_0(i_0 + float2(1.0f, 0.0f)), _S2), lerp(hash21_0(i_0 + float2(0.0f, 1.0f)), hash21_0(i_0 + float2(1.0f, 1.0f)), _S2), u_1.y);
}

float2 rot_0(float2 p_2, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S3 = p_2.x;
    float _S4 = p_2.y;
    return float2(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

float fbm_0(float2 p_3)
{
    float2 _S5 = p_3;
    int i_1 = int(0);
    float a_1 = 0.5f;
    float s_1 = 0.0f;
    for(;;)
    {
        if(i_1 < 5L)
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        float2 _S6 = rot_0(_S5, 0.5f) * 2.0199999809265137f + 17.0f;
        float a_2 = a_1 * 0.5f;
        int _S7 = i_1 + 1L;
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float gust_0(float2 p_4, float t_0)
{
    return sin(p_4.x * 0.80000001192092896f + p_4.y * 0.5f - t_0 * 2.2000000476837158f) * 0.5f + (fbm_0(p_4 * 0.34999999403953552f - float2(t_0 * 0.5f, 0.0f)) - 0.5f) * 1.2000000476837158f;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float3 col_0;
    float3 col_1;
    int k_0;
    bool _S8;
    float2 uv_0 = fragCoord_0 / res_0;
    float _S9 = uv_0.y;
    float3 col_2 = lerp(float3(0.11999999731779099f, 0.2800000011920929f, 0.079999998211860657f), lerp(float3(0.75f, 0.85000002384185791f, 0.69999998807907104f), float3(0.44999998807907104f, 0.69999998807907104f, 0.94999998807907104f), (float3)_S9), (float3)smoothstep(0.55000001192092896f, 1.0f, _S9));
    int layer_0 = int(0);
    for(;;)
    {
        if(layer_0 < 5L)
        {
        }
        else
        {
            break;
        }
        float fl_0 = float(layer_0);
        float scale_0 = 0.045000001788139343f + fl_0 * 0.02500000037252903f;
        float _S10 = 0.62000000476837158f - fl_0 * 0.10999999940395355f;
        float cells_0 = 1.0f / scale_0;
        float _S11 = uv_0.x;
        float _S12 = _S11 * cells_0 * 1.6000000238418579f;
        col_1 = col_2;
        k_0 = -2L;
        for(;;)
        {
            if(k_0 <= 2L)
            {
            }
            else
            {
                break;
            }
            float cx_0 = floor(_S12) + float(k_0);
            float h2_0 = hash21_0(float2(cx_0, fl_0 + 10.0f));
            float bx_0 = (cx_0 + hash21_0(float2(cx_0, fl_0))) / (cells_0 * 1.6000000238418579f);
            float hrel_0 = (_S9 - _S10) / ((0.11999999731779099f + 0.10000000149011612f * h2_0) * (0.60000002384185791f + fl_0 * 0.25f));
            if(hrel_0 < 0.0f)
            {
                _S8 = true;
            }
            else
            {
                _S8 = hrel_0 > 1.0f;
            }
            if(_S8)
            {
                k_0 = k_0 + 1L;
                continue;
            }
            float width_0 = scale_0 * 0.15999999642372131f * (1.0f - hrel_0) + 0.00079999997979030013f;
            float _S13 = abs(_S11 - bx_0 - gust_0(float2(bx_0 * 6.0f, fl_0), time_1) * 0.059999998658895493f * (0.5f + fl_0 * 0.20000000298023224f) * hrel_0 * hrel_0 - (h2_0 - 0.5f) * 0.029999999329447746f * hrel_0);
            if(_S13 < width_0)
            {
                col_0 = lerp(float3(0.15000000596046448f, 0.34999999403953552f, 0.079999998211860657f), float3(0.55000001192092896f, 0.75f, 0.20000000298023224f), (float3)h2_0) * (0.55000001192092896f + 0.44999998807907104f * hrel_0) * (0.60000002384185791f + 0.10000000149011612f * fl_0) + float3(0.10000000149011612f, 0.11999999731779099f, 0.019999999552965164f) * smoothstep(width_0 * 0.5f, 0.0f, _S13) * hrel_0;
            }
            else
            {
                col_0 = col_1;
            }
            col_1 = col_0;
            k_0 = k_0 + 1L;
        }
        int _S14 = layer_0 + 1L;
        col_2 = col_1;
        layer_0 = _S14;
    }
    k_0 = int(0);
    for(;;)
    {
        if(k_0 < 4L)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(k_0);
        float sx_0 = 0.15000000596046448f + fi_0 * 0.23999999463558197f + 0.029999999329447746f * sin(fi_0 * 5.0f);
        float wind_0 = gust_0(float2(sx_0 * 6.0f, 3.0f), time_1 + fi_0) * 0.05000000074505806f;
        float hrel_1 = (_S9 - 0.11999999731779099f) / 0.44999998807907104f;
        if(hrel_1 > 0.0f)
        {
            _S8 = hrel_1 < 1.0f;
        }
        else
        {
            _S8 = false;
        }
        bool _S15;
        if(_S8)
        {
            _S15 = (abs(uv_0.x - sx_0 - wind_0 * hrel_1 * hrel_1)) < 0.0040000001899898052f;
        }
        else
        {
            _S15 = false;
        }
        if(_S15)
        {
            col_0 = float3(0.20000000298023224f, 0.34999999403953552f, 0.10000000149011612f);
        }
        else
        {
            col_0 = col_2;
        }
        col_1 = col_0;
        int j_0 = int(0);
        for(;;)
        {
            if(j_0 < 5L)
            {
            }
            else
            {
                break;
            }
            float fj_0 = float(j_0);
            float ly_0 = 0.30000001192092896f + fj_0 * 0.059999998658895493f;
            float side_0;
            if((j_0 % 2L) == int(0))
            {
                side_0 = 1.0f;
            }
            else
            {
                side_0 = -1.0f;
            }
            float hr_0 = (ly_0 - 0.11999999731779099f) / 0.44999998807907104f;
            float2 q_2 = rot_0(uv_0 - float2(sx_0 + wind_0 * hr_0 * hr_0 + side_0 * 0.045000001788139343f, ly_0 + 0.019999999552965164f * sin(time_1 * 2.0f + fj_0 + fi_0)), side_0 * (0.60000002384185791f + 0.30000001192092896f * sin(time_1 * 1.5f + fj_0)) + wind_0 * 3.0f);
            q_2[int(0)] = q_2[int(0)] * 0.55000001192092896f;
            if((length(q_2 * float2(1.0f, 2.2000000476837158f)) - 0.035000000149011612f) < 0.0f)
            {
                col_1 = lerp(float3(0.25f, 0.5f, 0.11999999731779099f), float3(0.44999998807907104f, 0.64999997615814209f, 0.18000000715255737f), (float3)(fj_0 / 5.0f));
            }
            j_0 = j_0 + 1L;
        }
        int _S16 = k_0 + 1L;
        col_2 = col_1;
        k_0 = _S16;
    }
    return float4(col_2, 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S17 = pos_0.x;
    float _S18;
    if((u_0.flipY_0) > 0.5f)
    {
        _S18 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S18 = pos_0.y;
    }
    return shade_0(float2(_S17, _S18), u_0.resolution_0, u_0.time_0);
}

