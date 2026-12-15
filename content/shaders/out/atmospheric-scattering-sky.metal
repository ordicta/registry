#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 raySphere2_0(float3 ro_0, float3 rd_0, float r_0)
{
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - (dot(ro_0, ro_0) - r_0 * r_0);
    if(h_0 < 0.0f)
    {
        return float2(1.0e+09f, -1.0e+09f);
    }
    float h_1 = sqrt(h_0);
    float _S1 = - b_0;
    return float2(_S1 - h_1, _S1 + h_1);
}

float3 atmosphere_0(float3 ro_1, float3 rd_1, float3 sun_0)
{
    bool blocked_0;
    float2 at_0 = raySphere2_0(ro_1, rd_1, 6.471e+06f);
    float _S2 = at_0.y;
    if(_S2 < 0.0f)
    {
        return float3(0.0f, 0.0f, 0.0f);
    }
    float _S3 = raySphere2_0(ro_1, rd_1, 6.371e+06f).x;
    float tEnd_0;
    if(_S3 > 0.0f)
    {
        tEnd_0 = min(_S2, _S3);
    }
    else
    {
        tEnd_0 = _S2;
    }
    float _S4 = max(at_0.x, 0.0f);
    float _S5 = (tEnd_0 - _S4) / 16.0f;
    float3 br_0 = float3(5.80000005356851034e-06f, 1.3500000022759195e-05f, 3.310000101919286e-05f);
    float mu_0 = dot(rd_1, sun_0);
    float _S6 = 1.0f + mu_0 * mu_0;
    float pr_0 = 0.059683103114366531f * _S6;
    float pm_0 = 0.11936620622873306f * (0.42239999771118164f * _S6) / (2.5776000022888184f * pow(1.5776000022888184f - 1.5199999809265137f * mu_0, 1.5f));
    float3 _S7 = float3(0.0f, 0.0f, 0.0f);
    int i_0 = int(0);
    float odR_0 = 0.0f;
    float odM_0 = 0.0f;
    float3 sumR_0 = _S7;
    float3 sumM_0 = _S7;
    for(;;)
    {
        if(i_0 < int(16))
        {
        }
        else
        {
            break;
        }
        float3 p_0 = ro_1 + rd_1 * float3((_S4 + (float(i_0) + 0.5f) * _S5)) ;
        float _S8 = - (length(p_0) - 6.371e+06f);
        float hr_0 = exp(_S8 / 8000.0f) * _S5;
        float hm_0 = exp(_S8 / 1200.0f) * _S5;
        float odR_1 = odR_0 + hr_0;
        float odM_1 = odM_0 + hm_0;
        float _S9 = raySphere2_0(p_0, sun_0, 6.471e+06f).y / 8.0f;
        int j_0 = int(0);
        float odRl_0 = 0.0f;
        float odMl_0 = 0.0f;
        for(;;)
        {
            if(j_0 < int(8))
            {
            }
            else
            {
                blocked_0 = false;
                break;
            }
            float hq_0 = length(p_0 + sun_0 * float3((float(j_0) + 0.5f))  * float3(_S9) ) - 6.371e+06f;
            if(hq_0 < 0.0f)
            {
                blocked_0 = true;
                break;
            }
            float _S10 = - hq_0;
            float odRl_1 = odRl_0 + exp(_S10 / 8000.0f) * _S9;
            float odMl_1 = odMl_0 + exp(_S10 / 1200.0f) * _S9;
            j_0 = j_0 + int(1);
            odRl_0 = odRl_1;
            odMl_0 = odMl_1;
        }
        if(blocked_0)
        {
            i_0 = i_0 + int(1);
            odR_0 = odR_1;
            odM_0 = odM_1;
            continue;
        }
        float3 att_0 = exp(- (br_0 * float3((odR_1 + odRl_0))  + float3((2.3099999452824704e-05f * (odM_1 + odMl_0))) ));
        float3 sumM_1 = sumM_0 + float3(hm_0)  * att_0;
        sumR_0 = sumR_0 + float3(hr_0)  * att_0;
        sumM_0 = sumM_1;
        i_0 = i_0 + int(1);
        odR_0 = odR_1;
        odM_0 = odM_1;
    }
    return float3(22.0f)  * (sumR_0 * br_0 * float3(pr_0)  + sumM_0 * float3(2.0999999833293259e-05f)  * float3(pm_0) );
}

float3 tonemap_0(float3 c_0)
{
    float3 _S11 = max(c_0, float3(0.0f) );
    return _S11 / (float3(1.0f)  + _S11);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 rd_2 = normalize(float3(uv_0.x, uv_0.y + 0.31999999284744263f, 1.2999999523162842f));
    float3 sun_1 = normalize(float3(0.34999999403953552f, 0.55000001192092896f * sin(time_0 * 0.11999999731779099f) + 0.25f, 1.0f));
    float3 ro_2 = float3(0.0f, 6.371002e+06f, 0.0f);
    float _S12 = rd_2.y;
    float3 col_0;
    if(_S12 < 0.0f)
    {
        col_0 = mix(atmosphere_0(ro_2, normalize(float3(rd_2.x, 0.0010000000474974513f, rd_2.z)), sun_1) * float3(0.5f) , float3(0.079999998211860657f, 0.090000003576278687f, 0.070000000298023224f) * float3((1.0f + saturate(sun_1.y) * 2.0f)) , float3(saturate(- _S12 * 6.0f)) );
    }
    else
    {
        col_0 = atmosphere_0(ro_2, rd_2, sun_1);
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
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S13 = pos_0.x;
    float _S14;
    if((u_1->flipY_0) > 0.5f)
    {
        _S14 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S14 = pos_0.y;
    }
    pixelOutput_0 _S15 = { shade_0(float2(_S13, _S14), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S15;
}

