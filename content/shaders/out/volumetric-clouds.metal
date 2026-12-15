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

float hash31_0(float3 p_1)
{
    float3 _S2 = fract(p_1 * float3(0.31830990314483643f)  + float3(0.10000000149011612f) ) * float3(17.0f) ;
    float _S3 = _S2.x;
    float _S4 = _S2.y;
    float _S5 = _S2.z;
    return fract(_S3 * _S4 * _S5 * (_S3 + _S4 + _S5));
}

float vnoise3_0(float3 p_2)
{
    float3 i_0 = floor(p_2);
    float3 f_0 = fract(p_2);
    float3 u_0 = f_0 * f_0 * (float3(3.0f)  - float3(2.0f)  * f_0);
    float _S6 = u_0.x;
    float _S7 = u_0.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + float3(1.0f, 0.0f, 0.0f)), _S6), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 0.0f)), _S6), _S7), mix(mix(hash31_0(i_0 + float3(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 0.0f, 1.0f)), _S6), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 1.0f)), _S6), _S7), u_0.z);
}

float fbm3_0(float3 p_3)
{
    float3 _S8 = p_3;
    int i_1 = int(0);
    float a_0 = 0.5f;
    float s_0 = 0.0f;
    for(;;)
    {
        if(i_1 < int(5))
        {
        }
        else
        {
            break;
        }
        float s_1 = s_0 + a_0 * vnoise3_0(_S8);
        float3 _S9 = _S8 * float3(2.0299999713897705f)  + float3(11.699999809265137f) ;
        float a_1 = a_0 * 0.5f;
        int _S10 = i_1 + int(1);
        _S8 = _S9;
        i_1 = _S10;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float cloudDensity_0(float3 p_4, float t_0)
{
    float h_0 = (p_4.y - 2.0f) / 1.6000000238418579f;
    bool _S11;
    if(h_0 < 0.0f)
    {
        _S11 = true;
    }
    else
    {
        _S11 = h_0 > 1.0f;
    }
    if(_S11)
    {
        return 0.0f;
    }
    float3 q_2 = p_4 * float3(0.55000001192092896f)  + float3(t_0 * 0.079999998211860657f, 0.0f, t_0 * 0.029999999329447746f);
    return saturate((fbm3_0(q_2) * 0.69999998807907104f + fbm3_0(q_2 * float3(2.7000000476837158f) ) * 0.30000001192092896f - (0.43999999761581421f + 0.05000000074505806f * sin(t_0 * 0.10000000149011612f))) * 5.0f) * (smoothstep(0.0f, 0.20000000298023224f, h_0) * smoothstep(1.0f, 0.55000001192092896f, h_0));
}

float cloudLight_0(float3 p_5, float3 l_0, float t_1)
{
    int i_2 = int(0);
    float hs_0 = 0.11999999731779099f;
    float sum_0 = 0.0f;
    for(;;)
    {
        if(i_2 < int(6))
        {
        }
        else
        {
            break;
        }
        float sum_1 = sum_0 + cloudDensity_0(p_5 + l_0 * float3(hs_0) , t_1) * hs_0;
        float hs_1 = hs_0 * 1.7000000476837158f;
        i_2 = i_2 + int(1);
        hs_0 = hs_1;
        sum_0 = sum_1;
    }
    return exp(- sum_0 * 3.0f);
}

float3 tonemap_0(float3 c_0)
{
    float3 _S12 = max(c_0, float3(0.0f) );
    return _S12 / (float3(1.0f)  + _S12);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, 0.5f, 0.0f);
    float3 rd_0 = normalize(float3(uv_0.x, uv_0.y + 0.44999998807907104f, 1.2000000476837158f));
    float3 sun_0 = normalize(float3(0.60000002384185791f, 0.34999999403953552f, 0.69999998807907104f));
    float _S13 = rd_0.y;
    float _S14 = saturate(dot(rd_0, sun_0));
    float3 sky_0 = mix(float3(0.75f, 0.85000002384185791f, 0.94999998807907104f), float3(0.20000000298023224f, 0.44999998807907104f, 0.85000002384185791f), float3(saturate(_S13 * 1.2999999523162842f)) ) + float3(1.0f, 0.89999997615814209f, 0.69999998807907104f) * float3(pow(_S14, 64.0f))  * float3(0.60000002384185791f) ;
    float3 col_0;
    if(_S13 > 0.019999999552965164f)
    {
        float t0_0 = 1.5f / _S13;
        float ds_0 = (3.0999999046325684f / _S13 - t0_0) / 48.0f;
        float3 _S15 = float3(0.0f, 0.0f, 0.0f);
        float _S16 = hash21_0(fragCoord_0) * ds_0;
        float _S17 = 0.60000002384185791f + 0.80000001192092896f * pow(_S14, 8.0f);
        int i_3 = int(0);
        float trans_0 = 1.0f;
        col_0 = _S15;
        for(;;)
        {
            if(i_3 < int(48))
            {
            }
            else
            {
                break;
            }
            float3 p_6 = ro_0 + rd_0 * float3((t0_0 + float(i_3) * ds_0 + _S16)) ;
            float d_0 = cloudDensity_0(p_6, time_0);
            if(d_0 > 0.0010000000474974513f)
            {
                float li_0 = cloudLight_0(p_6, sun_0, time_0);
                float a_2 = 1.0f - exp(- d_0 * ds_0 * 4.0f);
                float3 acc_0 = col_0 + float3((trans_0 * a_2))  * (float3(1.0f, 0.97000002861022949f, 0.89999997615814209f) * float3(li_0)  * float3(_S17)  * float3(1.5f)  + float3(0.2199999988079071f, 0.27000001072883606f, 0.37999999523162842f) * float3((0.34999999403953552f + 0.64999997615814209f * li_0)) );
                float trans_1 = trans_0 * (1.0f - a_2);
                if(trans_1 < 0.0099999997764825821f)
                {
                    col_0 = acc_0;
                    trans_0 = trans_1;
                    break;
                }
                trans_0 = trans_1;
                col_0 = acc_0;
            }
            i_3 = i_3 + int(1);
        }
        col_0 = mix(sky_0, col_0 + sky_0 * float3(trans_0) , float3(exp(- t0_0 * 0.012000000104308128f)) );
    }
    else
    {
        col_0 = sky_0;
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
    float _S18 = pos_0.x;
    float _S19;
    if((u_2->flipY_0) > 0.5f)
    {
        _S19 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S19 = pos_0.y;
    }
    pixelOutput_0 _S20 = { shade_0(float2(_S18, _S19), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S20;
}

