#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 rot_0(float2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 aaScene_0(float2 frag_0, float2 res_0, float t_0)
{
    float2 p_1 = (float2(2.0f)  * frag_0 - res_0) / float2(res_0.y) ;
    float2 q_0 = rot_0(p_1 - float2(0.0f, 0.15000000596046448f), t_0 * 0.25f);
    float _S3 = q_0.y;
    float2 q2_0 = rot_0(p_1 - float2(0.75f, 0.25f), - t_0 * 0.20000000298023224f);
    float3 _S4 = mix(mix(float3(0.92000001668930054f, 0.89999997615814209f, 0.85000002384185791f), mix(float3(0.10000000149011612f, 0.11999999731779099f, 0.20000000298023224f), float3(0.94999998807907104f, 0.44999998807907104f, 0.15000000596046448f), float3(step(0.0f, sin(q_0.x * 38.0f / (1.0f + 0.60000002384185791f * _S3 * _S3 + 0.30000001192092896f)))) ), float3(smoothstep(0.0030000000260770321f, -0.0030000000260770321f, length(p_1 - float2(-0.69999998807907104f, 0.20000000298023224f)) - 0.44999998807907104f)) ), float3(0.10000000149011612f, 0.44999998807907104f, 0.60000002384185791f), float3(smoothstep(0.0030000000260770321f, -0.0030000000260770321f, length(q2_0) - 0.30000001192092896f - 0.14000000059604645f * cos(atan2(q2_0.y, q2_0.x) * 5.0f))) );
    float _S5 = p_1.y;
    float3 col_0;
    if(_S5 < -0.34999999403953552f)
    {
        float z_0 = 1.0f / (- _S5 + 0.019999999552965164f);
        col_0 = mix(float3(0.15000000596046448f, 0.15000000596046448f, 0.18000000715255737f), float3(0.85000002384185791f, 0.81999999284744263f, 0.75f), float3(modf1_0(floor(p_1.x * z_0 * 1.2000000476837158f) + floor(z_0 * 0.80000001192092896f + t_0 * 0.30000001192092896f), 2.0f)) );
    }
    else
    {
        col_0 = _S4;
    }
    int i_0 = int(0);
    for(;;)
    {
        if(i_0 < int(6))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float3 _S6 = mix(col_0, float3(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), float3((smoothstep(0.0030000000260770321f, -0.0030000000260770321f, abs((p_1.x - (-1.6000000238418579f + fi_0 * 0.62000000476837158f)) * 0.89999997615814209f + (_S5 - -0.10000000149011612f) * (0.15000000596046448f + fi_0 * 0.11999999731779099f)) - 0.0040000001899898052f) * step(_S5, 0.0f) * step(-0.34999999403953552f, _S5))) );
        int _S7 = i_0 + int(1);
        col_0 = _S6;
        i_0 = _S7;
    }
    return col_0;
}

float lumaOf_0(float3 c_1)
{
    return dot(c_1, float3(0.29899999499320984f, 0.58700001239776611f, 0.11400000005960464f));
}

float4 shade_0(float2 fragCoord_0, float2 res_1, float time_0)
{
    float3 rgbM_0 = aaScene_0(fragCoord_0, res_1, time_0);
    float _S8 = fragCoord_0.x;
    float _S9 = res_1.x * 0.5f;
    if(_S8 < _S9)
    {
        if((abs(_S8 - _S9)) < 1.5f)
        {
            return float4(1.0f, 1.0f, 1.0f, 1.0f);
        }
        return float4(rgbM_0, 1.0f);
    }
    float lM_0 = lumaOf_0(rgbM_0);
    float lNW_0 = lumaOf_0(aaScene_0(fragCoord_0 + float2(-1.0f, 1.0f), res_1, time_0));
    float lNE_0 = lumaOf_0(aaScene_0(fragCoord_0 + float2(1.0f, 1.0f), res_1, time_0));
    float lSW_0 = lumaOf_0(aaScene_0(fragCoord_0 + float2(-1.0f, -1.0f), res_1, time_0));
    float lSE_0 = lumaOf_0(aaScene_0(fragCoord_0 + float2(1.0f, -1.0f), res_1, time_0));
    float _S10 = min(lM_0, min(min(lNW_0, lNE_0), min(lSW_0, lSE_0)));
    float _S11 = max(lM_0, max(max(lNW_0, lNE_0), max(lSW_0, lSE_0)));
    float3 result_0;
    if((_S11 - _S10) >= (max(0.031199999153614044f, _S11 * 0.125f)))
    {
        thread float2 dir_0;
        float _S12 = lNW_0 + lNE_0;
        dir_0.x = - (_S12 - (lSW_0 + lSE_0));
        dir_0.y = lNW_0 + lSW_0 - (lNE_0 + lSE_0);
        float2 _S13 = clamp(dir_0 * float2((1.0f / (min(abs(dir_0.x), abs(dir_0.y)) + max((_S12 + lSW_0 + lSE_0) * 0.25f * 0.125f, 0.0078125f)))) , float2(-8.0f, -8.0f), float2(8.0f, 8.0f));
        dir_0 = _S13;
        float3 _S14 = float3(0.5f) ;
        float3 rgbA_0 = _S14 * (aaScene_0(fragCoord_0 + _S13 * float2(-0.1666666567325592f) , res_1, time_0) + aaScene_0(fragCoord_0 + _S13 * float2(0.16666668653488159f) , res_1, time_0));
        float3 rgbB_0 = rgbA_0 * _S14 + float3(0.25f)  * (aaScene_0(fragCoord_0 + _S13 * float2(-0.5f) , res_1, time_0) + aaScene_0(fragCoord_0 + _S13 * float2(0.5f) , res_1, time_0));
        float lB_0 = lumaOf_0(rgbB_0);
        bool _S15;
        if(lB_0 < _S10)
        {
            _S15 = true;
        }
        else
        {
            _S15 = lB_0 > _S11;
        }
        if(_S15)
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
    if((abs(_S8 - _S9)) < 1.5f)
    {
        return float4(1.0f, 1.0f, 1.0f, 1.0f);
    }
    return float4(result_0, 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S16 = pos_0.x;
    float _S17;
    if((u_1->flipY_0) > 0.5f)
    {
        _S17 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    pixelOutput_0 _S18 = { shade_0(float2(_S16, _S17), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S18;
}

