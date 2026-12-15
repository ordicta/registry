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

float hash31_0(float3 p_4)
{
    float3 _S8 = fract(p_4 * float3(0.31830990314483643f)  + float3(0.10000000149011612f) ) * float3(17.0f) ;
    float _S9 = _S8.x;
    float _S10 = _S8.y;
    float _S11 = _S8.z;
    return fract(_S9 * _S10 * _S11 * (_S9 + _S10 + _S11));
}

float vnoise3_0(float3 p_5)
{
    float3 i_2 = floor(p_5);
    float3 f_1 = fract(p_5);
    float3 u_1 = f_1 * f_1 * (float3(3.0f)  - float3(2.0f)  * f_1);
    float _S12 = u_1.x;
    float _S13 = u_1.y;
    return mix(mix(mix(hash31_0(i_2), hash31_0(i_2 + float3(1.0f, 0.0f, 0.0f)), _S12), mix(hash31_0(i_2 + float3(0.0f, 1.0f, 0.0f)), hash31_0(i_2 + float3(1.0f, 1.0f, 0.0f)), _S12), _S13), mix(mix(hash31_0(i_2 + float3(0.0f, 0.0f, 1.0f)), hash31_0(i_2 + float3(1.0f, 0.0f, 1.0f)), _S12), mix(hash31_0(i_2 + float3(0.0f, 1.0f, 1.0f)), hash31_0(i_2 + float3(1.0f, 1.0f, 1.0f)), _S12), _S13), u_1.z);
}

float fbm3_0(float3 p_6)
{
    float3 _S14 = p_6;
    int i_3 = int(0);
    float a_3 = 0.5f;
    float s_3 = 0.0f;
    for(;;)
    {
        if(i_3 < int(5))
        {
        }
        else
        {
            break;
        }
        float s_4 = s_3 + a_3 * vnoise3_0(_S14);
        float3 _S15 = _S14 * float3(2.0299999713897705f)  + float3(11.699999809265137f) ;
        float a_4 = a_3 * 0.5f;
        int _S16 = i_3 + int(1);
        _S14 = _S15;
        i_3 = _S16;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

float3 tonemap_0(float3 c_1)
{
    float3 _S17 = max(c_1, float3(0.0f) );
    return _S17 / (float3(1.0f)  + _S17);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, 0.0f, 3.0f);
    float3 rd_0 = normalize(float3(uv_0, -1.7000000476837158f));
    float3 bg_0 = float3(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f) + float3((0.019999999552965164f * fbm_0(uv_0 * float2(3.0f) ))) ;
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - dot(ro_0, ro_0) + 1.2999999523162842f;
    if(h_0 < 0.0f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 n_0 = normalize(ro_0 + rd_0 * float3((- b_0 - sqrt(h_0))) );
    float3 _S18 = - rd_0;
    float cosT_0 = saturate(dot(n_0, _S18));
    float _S19 = n_0.y;
    float3 _S20 = float3(0.5f) ;
    float fres_0 = 0.039999999105930328f + 0.95999997854232788f * pow(1.0f - cosT_0, 3.0f);
    return float4(gammaOut_0(tonemap_0((_S20 - _S20 * cos(float3((6.2831854820251465f * (2.6600000858306885f * (380.0f + 260.0f * fbm3_0(n_0 * float3(2.0f)  + float3(0.0f, time_0 * 0.11999999731779099f, time_0 * 0.05000000074505806f)) + 80.0f * sin(_S19 * 6.0f - time_0 * 0.40000000596046448f)) * sqrt(max(1.0f - (1.0f - cosT_0 * cosT_0) / 1.7689001560211182f, 0.0f)))))  / float3(650.0f, 532.0f, 450.0f) + float3(3.1415927410125732f) )) * float3((0.34999999403953552f + 1.2000000476837158f * fres_0))  + mix(float3(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), float3(0.30000001192092896f, 0.34999999403953552f, 0.44999998807907104f), float3((_S19 * 0.5f + 0.5f)) ) * float3(fres_0)  + float3((pow(saturate(dot(reflect(- normalize(float3(0.5f, 0.69999998807907104f, 0.60000002384185791f)), n_0), _S18)), 120.0f) * 0.80000001192092896f)) )), 1.0f);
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
    Uniforms_0 constant* u_2;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_3 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_2 = u_3;
    float _S21 = pos_0.x;
    float _S22;
    if((u_3->flipY_0) > 0.5f)
    {
        _S22 = (&kernelContext_0)->u_2->resolution_0.y - pos_0.y;
    }
    else
    {
        _S22 = pos_0.y;
    }
    pixelOutput_0 _S23 = { shade_0(float2(_S21, _S22), (&kernelContext_0)->u_2->resolution_0, (&kernelContext_0)->u_2->time_1) };
    return _S23;
}

