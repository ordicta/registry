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

float terrainH_0(float2 p_4)
{
    return fbm_0(p_4 * float2(0.30000001192092896f) ) * 3.0f - 1.2000000476837158f;
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, 1.6000000238418579f, time_0 * 1.5f);
    float3 rd_0 = normalize(float3(uv_0.x, uv_0.y - 0.25f, 1.5f));
    float3 sun_0 = normalize(float3(0.60000002384185791f, 0.34999999403953552f, 0.69999998807907104f));
    float3 sky_0 = mix(float3(0.75f, 0.80000001192092896f, 0.89999997615814209f), float3(0.30000001192092896f, 0.5f, 0.85000002384185791f), float3(saturate(rd_0.y * 2.0f)) ) + float3(1.0f, 0.80000001192092896f, 0.5f) * float3(pow(saturate(dot(rd_0, sun_0)), 64.0f)) ;
    int i_2 = int(0);
    float t_0 = 0.10000000149011612f;
    for(;;)
    {
        if(i_2 < int(90))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float3 p_5 = ro_0 + rd_0 * float3(t_0) ;
        float h_0 = p_5.y - terrainH_0(p_5.xz);
        if(h_0 < (0.0020000000949949026f * t_0))
        {
            hit_0 = 1.0f;
            break;
        }
        float t_1 = t_0 + (h_0 * 0.44999998807907104f + 0.0099999997764825821f * t_0);
        if(t_1 > 40.0f)
        {
            hit_0 = 0.0f;
            t_0 = t_1;
            break;
        }
        i_2 = i_2 + int(1);
        t_0 = t_1;
    }
    float3 col_0;
    if(hit_0 > 0.5f)
    {
        float2 _S8 = (ro_0 + rd_0 * float3(t_0) ).xz;
        float2 _S9 = float2(0.019999999552965164f, 0.0f);
        float2 _S10 = float2(0.0f, 0.019999999552965164f);
        float3 n_0 = normalize(float3(terrainH_0(_S8 - _S9) - terrainH_0(_S8 + _S9), 0.039999999105930328f, terrainH_0(_S8 - _S10) - terrainH_0(_S8 + _S10)));
        col_0 = mix(mix(float3(0.44999998807907104f, 0.40000000596046448f, 0.34999999403953552f), float3(0.25f, 0.40000000596046448f, 0.15000000596046448f), float3(smoothstep(0.69999998807907104f, 0.89999997615814209f, n_0.y)) ) * float3((0.25f + 0.89999997615814209f * saturate(dot(n_0, sun_0)))) , sky_0, float3((1.0f - exp(-0.0040000001899898052f * t_0 * t_0))) );
    }
    else
    {
        col_0 = sky_0;
    }
    return float4(gammaOut_0(col_0), 1.0f);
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
    float _S11 = pos_0.x;
    float _S12;
    if((u_2->flipY_0) > 0.5f)
    {
        _S12 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S12 = pos_0.y;
    }
    pixelOutput_0 _S13 = { shade_0(float2(_S11, _S12), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S13;
}

