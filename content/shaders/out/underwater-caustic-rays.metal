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

float waterSurf_0(float2 p_4, float t_0)
{
    return fbm_0(p_4 * float2(0.80000001192092896f)  + float2(t_0 * 0.15000000596046448f, t_0 * 0.10000000149011612f)) * 0.5f + 0.15000000596046448f * sin(p_4.x * 3.0f + t_0) * sin(p_4.y * 2.2999999523162842f - t_0 * 0.69999998807907104f);
}

float causticAt_0(float2 p_5, float t_1)
{
    float2 _S8 = float2(0.079999998211860657f, 0.0f);
    float2 _S9 = float2(0.0f, 0.079999998211860657f);
    return pow(1.0f / (1.0f + max((waterSurf_0(p_5 + _S8, t_1) + waterSurf_0(p_5 - _S8, t_1) + waterSurf_0(p_5 + _S9, t_1) + waterSurf_0(p_5 - _S9, t_1) - 4.0f * waterSurf_0(p_5, t_1)) / 0.006399999838322401f, -0.94999998807907104f) * 0.60000002384185791f + 0.60000002384185791f), 4.0f) * 1.5f;
}

float3 tonemap_0(float3 c_1)
{
    float3 _S10 = max(c_1, float3(0.0f) );
    return _S10 / (float3(1.0f)  + _S10);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, -3.0f, 0.0f);
    float3 rd_0 = normalize(float3(uv_0.x, 1.1000000238418579f, uv_0.y + 0.20000000298023224f));
    float3 sun_0 = normalize(float3(0.20000000298023224f, 1.0f, 0.30000001192092896f));
    float3 water_0 = float3(0.0f, 0.2199999988079071f, 0.34999999403953552f);
    float3 _S11 = water_0 * float3(0.40000000596046448f) ;
    float _S12 = rd_0.y;
    float3 col_0;
    if(_S12 > 0.0099999997764825821f)
    {
        float t_2 = 3.0f / _S12;
        col_0 = ro_0 + rd_0 * float3(t_2) ;
        float t_3 = t_2;
        int i_2 = int(0);
        for(;;)
        {
            if(i_2 < int(3))
            {
            }
            else
            {
                break;
            }
            float t_4 = (waterSurf_0(col_0.xz, time_0) * 0.30000001192092896f - -3.0f) / _S12;
            float3 _S13 = ro_0 + rd_0 * float3(t_4) ;
            int _S14 = i_2 + int(1);
            col_0 = _S13;
            t_3 = t_4;
            i_2 = _S14;
        }
        float2 _S15 = col_0.xz;
        float2 _S16 = float2(0.05000000074505806f, 0.0f);
        float2 _S17 = float2(0.0f, 0.05000000074505806f);
        float2 grad_0 = float2(waterSurf_0(_S15 + _S16, time_0) - waterSurf_0(_S15 - _S16, time_0), waterSurf_0(_S15 + _S17, time_0) - waterSurf_0(_S15 - _S17, time_0)) * float2(0.30000001192092896f)  / float2(0.10000000149011612f) ;
        float3 n_0 = normalize(float3(- grad_0.x, 1.0f, - grad_0.y));
        float3 rr_0 = refract(rd_0, - n_0, 1.3329999446868896f);
        float3 above_0;
        if((dot(rr_0, rr_0)) < 0.0099999997764825821f)
        {
            above_0 = float3(0.40000000596046448f, 0.69999998807907104f, 0.80000001192092896f);
        }
        else
        {
            above_0 = mix(float3(0.25f, 0.55000001192092896f, 0.75f), float3(0.05000000074505806f, 0.25f, 0.60000002384185791f), float3(saturate(rr_0.y)) ) + float3(8.0f, 7.5f, 6.0f) * float3(pow(saturate(dot(rr_0, sun_0)), 300.0f)) ;
        }
        float3 col_1 = mix(above_0, water_0 * float3(0.60000002384185791f) , float3(((0.019999999552965164f + 0.98000001907348633f * pow(1.0f - saturate(dot(n_0, rd_0)), 4.0f)) * 0.60000002384185791f)) ) + float3(causticAt_0(_S15, time_0))  * float3(0.60000002384185791f, 0.89999997615814209f, 0.85000002384185791f) * float3(0.89999997615814209f) ;
        i_2 = int(1);
        float rays_0 = 0.0f;
        for(;;)
        {
            if(i_2 <= int(12))
            {
            }
            else
            {
                break;
            }
            float _S18 = float(i_2);
            float3 q_2 = ro_0 + rd_0 * float3((t_3 * _S18 / 12.0f)) ;
            float rays_1 = rays_0 + causticAt_0(q_2.xz - sun_0.xz * float2(q_2.y)  / float2(sun_0.y)  * float2(0.0f) , time_0) * (1.0f - _S18 / 12.0f);
            i_2 = i_2 + int(1);
            rays_0 = rays_1;
        }
        col_0 = mix(water_0 * float3(0.34999999403953552f) , col_1 + float3((rays_0 / 12.0f))  * float3(0.25f, 0.44999998807907104f, 0.44999998807907104f) * float3(0.80000001192092896f) , float3(exp(- t_3 * 0.090000003576278687f)) );
    }
    else
    {
        col_0 = _S11;
    }
    return float4(gammaOut_0(tonemap_0(col_0)), 1.0f);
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
    float _S19 = pos_0.x;
    float _S20;
    if((u_2->flipY_0) > 0.5f)
    {
        _S20 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    pixelOutput_0 _S21 = { shade_0(float2(_S19, _S20), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S21;
}

