#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 camRay_0(float2 uv_0, float fov_0)
{
    return normalize(float3(uv_0, fov_0));
}

float3 lookDir_0(float3 ro_0, float3 ta_0, float3 c_0)
{
    float3 f_0 = normalize(ta_0 - ro_0);
    float3 r_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * float3(c_0.x)  + cross(f_0, r_0) * float3(c_0.y)  + f_0 * float3(c_0.z) );
}

float hash31_0(float3 p_0)
{
    float3 _S1 = fract(p_0 * float3(0.31830990314483643f)  + float3(0.10000000149011612f) ) * float3(17.0f) ;
    float _S2 = _S1.x;
    float _S3 = _S1.y;
    float _S4 = _S1.z;
    return fract(_S2 * _S3 * _S4 * (_S2 + _S3 + _S4));
}

float vnoise3_0(float3 p_1)
{
    float3 i_0 = floor(p_1);
    float3 f_1 = fract(p_1);
    float3 u_0 = f_1 * f_1 * (float3(3.0f)  - float3(2.0f)  * f_1);
    float _S5 = u_0.x;
    float _S6 = u_0.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + float3(1.0f, 0.0f, 0.0f)), _S5), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 0.0f)), _S5), _S6), mix(mix(hash31_0(i_0 + float3(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 0.0f, 1.0f)), _S5), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 1.0f)), _S5), _S6), u_0.z);
}

float fbm3_0(float3 p_2)
{
    float3 _S7 = p_2;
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
        float s_1 = s_0 + a_0 * vnoise3_0(_S7);
        float3 _S8 = _S7 * float3(2.0299999713897705f)  + float3(11.699999809265137f) ;
        float a_1 = a_0 * 0.5f;
        int _S9 = i_1 + int(1);
        _S7 = _S8;
        i_1 = _S9;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float dissSdf_0(float3 p_3, float t_0)
{
    return length(p_3) - 1.0f - 0.079999998211860657f * fbm3_0(p_3 * float3(2.5f)  + float3((t_0 * 0.10000000149011612f)) );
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
    float3 col_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_1 = float3(0.0f, 0.30000001192092896f, 3.2000000476837158f);
    float3 _S11 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    float3 bg_0 = mix(float3(0.079999998211860657f, 0.070000000298023224f, 0.10000000149011612f), float3(0.019999999552965164f, 0.019999999552965164f, 0.039999999105930328f), float3((uv_1.y * 0.5f + 0.5f)) );
    float _S12 = 0.43999999761581421f + 0.10000000149011612f * sin(time_0 * 0.5f);
    int i_2 = int(0);
    float d_0 = 0.0f;
    for(;;)
    {
        if(i_2 < int(120))
        {
        }
        else
        {
            col_0 = bg_0;
            break;
        }
        float3 p_4 = ro_1 + _S11 * float3(d_0) ;
        float h_0 = dissSdf_0(p_4, time_0);
        if(h_0 < 0.0010000000474974513f)
        {
            float nz_0 = fbm3_0(p_4 * float3(2.2000000476837158f) ) * 0.80000001192092896f + fbm3_0(p_4 * float3(6.0f) ) * 0.20000000298023224f;
            if(nz_0 > _S12)
            {
                float3 _S13 = float3(0.0020000000949949026f, 0.0f, 0.0f);
                float3 _S14 = float3(0.0f, 0.0020000000949949026f, 0.0f);
                float3 _S15 = float3(0.0f, 0.0f, 0.0020000000949949026f);
                col_0 = mix(mix(float3(0.34999999403953552f, 0.33000001311302185f, 0.31999999284744263f), float3(0.60000002384185791f, 0.57999998331069946f, 0.55000001192092896f), float3(fbm3_0(p_4 * float3(8.0f) )) ) * float3((0.20000000298023224f + 0.80000001192092896f * saturate(dot(normalize(float3(dissSdf_0(p_4 + _S13, time_0) - dissSdf_0(p_4 - _S13, time_0), dissSdf_0(p_4 + _S14, time_0) - dissSdf_0(p_4 - _S14, time_0), dissSdf_0(p_4 + _S15, time_0) - dissSdf_0(p_4 - _S15, time_0))), normalize(float3(0.60000002384185791f, 0.69999998807907104f, 0.5f)))))) , mix(float3(3.0f, 0.40000000596046448f, 0.05000000074505806f), float3(4.0f, 2.5f, 0.60000002384185791f), float3(smoothstep(_S12 + 0.029999999329447746f, _S12, nz_0)) ), float3((1.0f - smoothstep(_S12, _S12 + 0.079999998211860657f, nz_0))) );
                break;
            }
            d_0 = d_0 + 0.0099999997764825821f;
        }
        else
        {
            d_0 = d_0 + h_0 * 0.69999998807907104f;
        }
        if(d_0 > 8.0f)
        {
            col_0 = bg_0;
            break;
        }
        i_2 = i_2 + int(1);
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

