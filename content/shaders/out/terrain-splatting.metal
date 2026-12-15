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

float terrH_0(float2 p_4)
{
    return fbm_0(p_4 * float2(0.34999999403953552f) ) * 3.2000000476837158f + fbm_0(p_4 * float2(1.2999999523162842f) ) * 0.5f - 1.3999999761581421f;
}

float3 splatMat_0(float2 p_5, int k_0)
{
    if(k_0 == int(0))
    {
        return mix(float3(0.75999999046325684f, 0.68000000715255737f, 0.44999998807907104f), float3(0.87999999523162842f, 0.81999999284744263f, 0.60000002384185791f), float3(vnoise_0(p_5 * float2(18.0f) )) );
    }
    if(k_0 == int(1))
    {
        return mix(float3(0.18000000715255737f, 0.36000001430511475f, 0.10000000149011612f), float3(0.36000001430511475f, 0.51999998092651367f, 0.15999999642372131f), float3(vnoise_0(p_5 * float2(30.0f) )) ) * float3((0.85000002384185791f + 0.30000001192092896f * vnoise_0(p_5 * float2(4.0f) ))) ;
    }
    if(k_0 == int(2))
    {
        return mix(float3(0.2800000011920929f, 0.25f, 0.23000000417232513f), float3(0.55000001192092896f, 0.5f, 0.44999998807907104f), float3(fbm_0(p_5 * float2(6.0f)  + float2(fbm_0(p_5 * float2(2.0f) )) )) );
    }
    return mix(float3(0.85000002384185791f, 0.87999999523162842f, 0.94999998807907104f), float3(1.0f, 1.0f, 1.0f), float3(vnoise_0(p_5 * float2(12.0f) )) );
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float _S8 = time_0 * 0.60000002384185791f;
    float _S9 = time_0 * 0.40000000596046448f;
    thread float3 ro_0 = float3(_S8, 3.2000000476837158f, _S9);
    ro_0.y = max(3.2000000476837158f, terrH_0(float2(_S8, _S9)) + 1.5f);
    float3 rd_0 = normalize(float3(uv_0.x, uv_0.y - 0.34999999403953552f, 1.2999999523162842f));
    float3 sun_0 = normalize(float3(0.5f, 0.69999998807907104f, -0.30000001192092896f));
    float3 sky_0 = mix(float3(0.80000001192092896f, 0.85000002384185791f, 0.92000001668930054f), float3(0.34999999403953552f, 0.55000001192092896f, 0.85000002384185791f), float3(saturate(rd_0.y * 2.0f)) );
    int i_2 = int(0);
    float t_0 = 0.05000000074505806f;
    for(;;)
    {
        if(i_2 < int(110))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float3 p_6 = ro_0 + rd_0 * float3(t_0) ;
        float h_0 = p_6.y - terrH_0(p_6.xz);
        if(h_0 < (0.0020000000949949026f * t_0))
        {
            hit_0 = 1.0f;
            break;
        }
        float t_1 = t_0 + (h_0 * 0.40000000596046448f + 0.004999999888241291f * t_0);
        if(t_1 > 50.0f)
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
        float3 p_7 = ro_0 + rd_0 * float3(t_0) ;
        float2 _S10 = p_7.xz;
        float2 _S11 = float2(0.029999999329447746f, 0.0f);
        float2 _S12 = float2(0.0f, 0.029999999329447746f);
        float3 n_0 = normalize(float3(terrH_0(_S10 - _S11) - terrH_0(_S10 + _S11), 0.059999998658895493f, terrH_0(_S10 - _S12) - terrH_0(_S10 + _S12)));
        float h_1 = p_7.y;
        float w0_0 = smoothstep(-0.20000000298023224f, -0.69999998807907104f, h_1);
        float w3_0 = smoothstep(1.0f, 1.6000000238418579f, h_1);
        float w2_0 = smoothstep(0.11999999731779099f, 0.30000001192092896f, 1.0f - n_0.y);
        thread float4 w_0 = float4(w0_0, 1.0f, w2_0, w3_0);
        float _S13 = 1.0f - w3_0;
        w_0.y = w_0.y * ((1.0f - w0_0) * _S13);
        w_0.x = w_0.x * ((1.0f - w2_0) * _S13);
        float4 _S14 = w_0 * w_0 * w_0;
        float4 _S15 = _S14 / float4(max(_S14.x + _S14.y + _S14.z + _S14.w, 9.9999997473787516e-05f)) ;
        w_0 = _S15;
        col_0 = mix((splatMat_0(_S10, int(0)) * float3(_S15.x)  + splatMat_0(_S10, int(1)) * float3(_S15.y)  + splatMat_0(_S10, int(2)) * float3(_S15.z)  + splatMat_0(_S10, int(3)) * float3(_S15.w) ) * float3((0.30000001192092896f + 0.80000001192092896f * saturate(dot(n_0, sun_0)))) , sky_0, float3((1.0f - exp(-0.0030000000260770321f * t_0 * t_0))) );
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
    float _S16 = pos_0.x;
    float _S17;
    if((u_2->flipY_0) > 0.5f)
    {
        _S17 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    pixelOutput_0 _S18 = { shade_0(float2(_S16, _S17), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S18;
}

