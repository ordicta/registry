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

float sphHit2_0(float3 ro_1, float3 rd_0, float3 c_1, float r_1)
{
    float3 oc_0 = ro_1 - c_1;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if(h_0 < 0.0f)
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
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

float3 tonemap_0(float3 c_2)
{
    float3 _S3 = max(c_2, float3(0.0f) );
    return _S3 / (float3(1.0f)  + _S3);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    bool _S4;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_2 = float3(0.0f, 1.2999999523162842f, 4.1999998092651367f);
    float3 rd_1 = lookDir_0(ro_2, float3(0.0f, 0.30000001192092896f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    float3 _S5 = float3(0.0f, 0.0f, 0.0f);
    float best_0 = 1.0e+09f;
    float bid_0 = -1.0f;
    float3 bc_0 = _S5;
    int i_0 = int(0);
    for(;;)
    {
        if(i_0 < int(3))
        {
        }
        else
        {
            break;
        }
        float _S6 = float(i_0);
        float3 c_4 = float3(-1.5f + 1.5f * _S6, 0.62000000476837158f + 0.039999999105930328f * sin(time_0 + _S6), 0.0f);
        float t_0 = sphHit2_0(ro_2, rd_1, c_4, 0.62000000476837158f);
        if(t_0 > 0.0f)
        {
            _S4 = t_0 < best_0;
        }
        else
        {
            _S4 = false;
        }
        if(_S4)
        {
            best_0 = t_0;
            bid_0 = _S6;
            bc_0 = c_4;
        }
        i_0 = i_0 + int(1);
    }
    float _S7 = rd_1.y;
    float tp_0;
    if(_S7 < 0.0f)
    {
        tp_0 = -1.2999999523162842f / _S7;
    }
    else
    {
        tp_0 = 1.0e+09f;
    }
    float3 l_1 = normalize(float3(0.40000000596046448f, 0.80000001192092896f, 0.60000002384185791f));
    float3 l2_0 = normalize(float3(-0.69999998807907104f, 0.5f, -0.30000001192092896f));
    bool _S8 = bid_0 < 0.0f;
    if(_S8)
    {
        _S4 = tp_0 > 1.0e+08f;
    }
    else
    {
        _S4 = false;
    }
    float3 col_0;
    if(_S4)
    {
        col_0 = float3(0.029999999329447746f, 0.035000000149011612f, 0.05000000074505806f) + float3((0.029999999329447746f * uv_1.y)) ;
    }
    else
    {
        if(_S8)
        {
            _S4 = true;
        }
        else
        {
            _S4 = tp_0 < best_0;
        }
        if(_S4)
        {
            float3 p_0 = ro_2 + rd_1 * float3(tp_0) ;
            col_0 = mix(float3(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f), float3(0.15999999642372131f, 0.15999999642372131f, 0.18999999761581421f), float3(modf1_0(floor(p_0.x * 1.5f) + floor(p_0.z * 1.5f), 2.0f)) ) * float3((1.0f - 0.5f * saturate(length(p_0.xz) / 8.0f))) ;
        }
        else
        {
            float3 n_1 = (ro_2 + rd_1 * float3(best_0)  - bc_0) / float3(0.62000000476837158f) ;
            float3 v_1 = - rd_1;
            if(bid_0 < 0.5f)
            {
                col_0 = float3(0.60000002384185791f, 0.019999999552965164f, 0.029999999329447746f);
            }
            else
            {
                if(bid_0 < 1.5f)
                {
                    bc_0 = float3(0.019999999552965164f, 0.079999998211860657f, 0.44999998807907104f);
                }
                else
                {
                    bc_0 = float3(0.019999999552965164f, 0.30000001192092896f, 0.11999999731779099f);
                }
                col_0 = bc_0;
            }
            float3 h_2 = normalize(v_1 + l_1);
            float nl_1 = saturate(dot(n_1, l_1));
            float _S9 = dot(n_1, v_1);
            float _S10 = max(_S9, 0.0010000000474974513f);
            float Fc_0 = 0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(dot(v_1, h_2)), 5.0f);
            float _S11 = dot(n_1, l2_0);
            float3 rr_0 = reflect(rd_1, n_1);
            float _S12 = rr_0.y;
            col_0 = (pbrLight_0(n_1, v_1, l_1, col_0, 0.44999998807907104f, 0.0f) + pbrLight_0(n_1, v_1, l2_0, col_0, 0.44999998807907104f, 0.0f) * float3(0.5f) ) * float3(3.5f)  * float3((1.0f - Fc_0))  + float3((ggxD_0(saturate(dot(n_1, h_2)), 0.0015999999595806003f) * smithG1_0(nl_1, 0.039999999105930328f) * smithG1_0(_S10, 0.039999999105930328f) / max(4.0f * nl_1 * _S10, 9.9999997473787516e-05f) * nl_1 * Fc_0 * 3.5f + ggxD_0(saturate(dot(n_1, normalize(v_1 + l2_0))), 0.0015999999595806003f) / max(4.0f * max(_S11, 0.0010000000474974513f) * _S10, 9.9999997473787516e-05f) * saturate(_S11) * 0.5f))  + (mix(float3(0.05000000074505806f, 0.05000000074505806f, 0.070000000298023224f), float3(0.60000002384185791f, 0.64999997615814209f, 0.75f), float3(saturate(_S12 * 0.5f + 0.5f)) ) + float3((step(0.0f, sin(rr_0.x * 9.0f + _S12 * 3.0f)) * step(0.20000000298023224f, _S12) * 0.80000001192092896f)) ) * float3((0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(_S9), 5.0f)))  + col_0 * float3(0.05000000074505806f) ;
        }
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

