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

float clothH_0(float2 p_0, float t_0)
{
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return 0.2199999988079071f * sin(_S1 * 2.2000000476837158f + t_0 * 0.69999998807907104f) * cos(_S2 * 1.7000000476837158f - t_0 * 0.5f) + 0.079999998211860657f * sin(_S1 * 5.0f - _S2 * 3.0f + t_0);
}

float3 tonemap_0(float3 c_1)
{
    float3 _S3 = max(c_1, float3(0.0f) );
    return _S3 / (float3(1.0f)  + _S3);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float3 ro_1 = float3(0.0f, 1.5f, 3.0f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, -1.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.6000000238418579f));
    float3 bg_0 = float3(0.05000000074505806f, 0.039999999105930328f, 0.059999998658895493f);
    int i_0 = int(0);
    float t_1 = 0.10000000149011612f;
    for(;;)
    {
        if(i_0 < int(80))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float3 p_1 = ro_1 + rd_0 * float3(t_1) ;
        float h_0 = p_1.y - clothH_0(p_1.xz, time_0);
        if(h_0 < 0.0020000000949949026f)
        {
            hit_0 = 1.0f;
            break;
        }
        float t_2 = t_1 + h_0 * 0.60000002384185791f;
        if(t_2 > 14.0f)
        {
            hit_0 = 0.0f;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + int(1);
        t_1 = t_2;
    }
    if(hit_0 < 0.5f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 p_2 = ro_1 + rd_0 * float3(t_1) ;
    float2 _S4 = p_2.xz;
    float2 _S5 = float2(0.0099999997764825821f, 0.0f);
    float2 _S6 = float2(0.0f, 0.0099999997764825821f);
    float3 n_0 = normalize(float3(clothH_0(_S4 - _S5, time_0) - clothH_0(_S4 + _S5, time_0), 0.019999999552965164f, clothH_0(_S4 - _S6, time_0) - clothH_0(_S4 + _S6, time_0)));
    float3 v_0 = - rd_0;
    float3 l_0 = normalize(float3(0.30000001192092896f, 0.60000002384185791f, 0.69999998807907104f));
    float _S7 = max(dot(n_0, v_0), 0.0010000000474974513f);
    float nl_0 = saturate(dot(n_0, l_0));
    float nh_0 = saturate(dot(n_0, normalize(v_0 + l_0)));
    float3 sheenCol_0 = float3(0.89999997615814209f, 0.55000001192092896f, 0.75f);
    return float4(gammaOut_0(tonemap_0(mix(float3(0.25f, 0.029999999329447746f, 0.079999998211860657f) * float3((0.25f + 0.75f * nl_0))  * float3((0.89999997615814209f + 0.10000000149011612f * sin(p_2.x * 160.0f) * sin(p_2.z * 160.0f)))  + sheenCol_0 * float3((4.0f * pow(max(1.0f - nh_0 * nh_0, 0.0078125f), 1.0f) / 6.2831854820251465f))  * float3((1.0f / max(4.0f * (nl_0 + _S7 - nl_0 * _S7), 0.0010000000474974513f)))  * float3(nl_0)  * float3(3.0f)  + sheenCol_0 * float3(pow(1.0f - _S7, 3.0f))  * float3(0.25f) , bg_0, float3((1.0f - exp(-0.019999999552965164f * t_1 * t_1))) ) * float3(1.3999999761581421f) )), 1.0f);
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
    float _S8 = pos_0.x;
    float _S9;
    if((u_1->flipY_0) > 0.5f)
    {
        _S9 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    pixelOutput_0 _S10 = { shade_0(float2(_S8, _S9), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S10;
}

