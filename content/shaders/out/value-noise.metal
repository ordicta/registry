#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_1)
{
    float2 i_0 = floor(p_1);
    float2 f_0 = fract(p_1);
    float2 u_0 = f_0 * f_0 * (float2(3.0f)  - float2(2.0f)  * f_0);
    float _S2 = u_0.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + float2(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + float2(0.0f, 1.0f)), hash21_0(i_0 + float2(1.0f, 1.0f)), _S2), u_0.y);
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
        if(i_1 < int(5))
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        float2 _S6 = rot_0(_S5, 0.5f) * float2(2.0199999809265137f)  + float2(17.0f) ;
        float a_2 = a_1 * 0.5f;
        int _S7 = i_1 + int(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 p_4 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y)  * float2(4.0f)  + float2(time_0 * 0.11999999731779099f, time_0 * 0.05000000074505806f);
    float _S8 = fragCoord_0.x;
    float _S9 = res_0.x * 0.5f;
    float3 col_0;
    if(_S8 < _S9)
    {
        col_0 = mix(float3(0.05000000074505806f, 0.10000000149011612f, 0.20000000298023224f), float3(0.89999997615814209f, 0.80000001192092896f, 0.60000002384185791f), float3(vnoise_0(p_4)) );
    }
    else
    {
        col_0 = mix(float3(0.10000000149011612f, 0.079999998211860657f, 0.15000000596046448f), float3(0.85000002384185791f, 0.89999997615814209f, 0.94999998807907104f), float3((fbm_0(p_4) * 1.2999999523162842f)) );
    }
    if((abs(_S8 - _S9)) < 1.5f)
    {
        col_0 = float3(1.0f, 0.60000002384185791f, 0.20000000298023224f);
    }
    return float4(col_0, 1.0f);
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
    Uniforms_0 constant* u_1;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_2 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_1 = u_2;
    float _S10 = pos_0.x;
    float _S11;
    if((u_2->flipY_0) > 0.5f)
    {
        _S11 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    pixelOutput_0 _S12 = { shade_0(float2(_S10, _S11), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S12;
}

