#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float sphHit_0(float3 ro_0, float3 rd_0, float3 c_0, float r_0)
{
    float3 oc_0 = ro_0 - c_0;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_0 * r_0;
    if(h_0 < 0.0f)
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

float3 fresnelSchlick_0(float vh_0, float3 f0_0)
{
    return f0_0 + (float3(1.0f)  - f0_0) * float3(pow(saturate(1.0f - vh_0), 5.0f)) ;
}

float ggxD_0(float nh_0, float a_0)
{
    float a2_0 = a_0 * a_0;
    float d_0 = nh_0 * nh_0 * (a2_0 - 1.0f) + 1.0f;
    return a2_0 / max(3.1415927410125732f * d_0 * d_0, 9.99999997475242708e-07f);
}

float smithG1_0(float nx_0, float a_1)
{
    float a2_1 = a_1 * a_1;
    return 2.0f * nx_0 / max(nx_0 + sqrt(a2_1 + (1.0f - a2_1) * nx_0 * nx_0), 9.99999997475242708e-07f);
}

float3 pbrLight_0(float3 n_0, float3 v_0, float3 l_0, float3 albedo_0, float rough_0, float metal_0)
{
    float3 h_1 = normalize(v_0 + l_0);
    float nl_0 = saturate(dot(n_0, l_0));
    float _S1 = max(dot(n_0, v_0), 0.0010000000474974513f);
    float _S2 = max(rough_0 * rough_0, 0.0020000000949949026f);
    float3 F_0 = fresnelSchlick_0(saturate(dot(v_0, h_1)), mix(float3(0.039999999105930328f, 0.039999999105930328f, 0.039999999105930328f), albedo_0, float3(metal_0) ));
    return ((float3(1.0f)  - F_0) * float3((1.0f - metal_0))  * albedo_0 / float3(3.1415927410125732f)  + F_0 * float3(ggxD_0(saturate(dot(n_0, h_1)), _S2))  * float3((smithG1_0(nl_0, _S2) * smithG1_0(_S1, _S2)))  / float3(max(4.0f * nl_0 * _S1, 9.9999997473787516e-05f)) ) * float3(nl_0) ;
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
    float3 bc_0;
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_1 = float3(0.0f, 0.0f, 6.0f);
    float3 rd_1 = normalize(float3(uv_0, -3.4000000953674316f));
    float3 _S4 = float3(0.0f, 0.0f, 0.0f);
    float best_0 = 1.0e+09f;
    float bi_0 = -1.0f;
    float3 bc_1 = _S4;
    float br_0 = 0.0f;
    float bj_0 = 0.0f;
    int j_0 = int(0);
    for(;;)
    {
        if(j_0 < int(2))
        {
        }
        else
        {
            break;
        }
        float best_1 = best_0;
        float bi_1 = bi_0;
        bc_0 = bc_1;
        float br_1 = br_0;
        float bj_1 = bj_0;
        int i_0 = int(0);
        for(;;)
        {
            if(i_0 < int(5))
            {
            }
            else
            {
                break;
            }
            float _S5 = float(i_0);
            float _S6 = float(j_0);
            float3 c_3 = float3(-2.4000000953674316f + 1.2000000476837158f * _S5, -0.64999997615814209f + 1.2999999523162842f * _S6 + 0.05000000074505806f * sin(time_0 * 0.80000001192092896f + _S5), 0.0f);
            float t_0 = sphHit_0(ro_1, rd_1, c_3, 0.51999998092651367f);
            bool _S7;
            if(t_0 > 0.0f)
            {
                _S7 = t_0 < best_1;
            }
            else
            {
                _S7 = false;
            }
            if(_S7)
            {
                best_1 = t_0;
                bi_1 = _S5;
                bc_0 = c_3;
                br_1 = 0.51999998092651367f;
                bj_1 = _S6;
            }
            i_0 = i_0 + int(1);
        }
        int _S8 = j_0 + int(1);
        best_0 = best_1;
        bi_0 = bi_1;
        bc_1 = bc_0;
        br_0 = br_1;
        bj_0 = bj_1;
        j_0 = _S8;
    }
    float3 sun_0 = normalize(float3(sin(time_0 * 0.30000001192092896f) * 0.60000002384185791f, 0.69999998807907104f, 0.80000001192092896f));
    if(bi_0 < 0.0f)
    {
        bc_0 = float3(0.05000000074505806f, 0.054999999701976776f, 0.070000000298023224f) + float3(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f) * float3(uv_0.y) ;
    }
    else
    {
        float3 n_1 = (ro_1 + rd_1 * float3(best_0)  - bc_1) / float3(br_0) ;
        float3 v_1 = - rd_1;
        float rough_1 = 0.94999998807907104f - 0.20999999344348907f * bi_0;
        if(bj_0 > 0.5f)
        {
            bc_0 = float3(1.0f, 0.75999999046325684f, 0.34000000357627869f);
        }
        else
        {
            bc_0 = float3(0.80000001192092896f, 0.11999999731779099f, 0.10000000149011612f);
        }
        float3 rr_0 = reflect(rd_1, n_1);
        bc_0 = pbrLight_0(n_1, v_1, sun_0, bc_0, rough_1, bj_0) * float3(4.0f)  + (mix(float3(0.11999999731779099f, 0.11999999731779099f, 0.14000000059604645f), float3(0.44999998807907104f, 0.55000001192092896f, 0.75f), float3(saturate(rr_0.y * 0.5f + 0.5f)) ) + float3(6.0f, 5.5f, 4.5f) * float3(pow(saturate(dot(rr_0, sun_0)), 200.0f)) ) * fresnelSchlick_0(saturate(dot(n_1, v_1)), mix(float3(0.039999999105930328f, 0.039999999105930328f, 0.039999999105930328f), bc_0, float3(bj_0) )) * float3((1.0f - 0.60000002384185791f * rough_1))  / float3((1.0f + 3.0f * (rough_1 * rough_1)))  + bc_0 * float3((1.0f - bj_0))  * float3(0.059999998658895493f) ;
    }
    return float4(gammaOut_0(tonemap_0(bc_0)), 1.0f);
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
    float _S9 = pos_0.x;
    float _S10;
    if((u_1->flipY_0) > 0.5f)
    {
        _S10 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    pixelOutput_0 _S11 = { shade_0(float2(_S9, _S10), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S11;
}

