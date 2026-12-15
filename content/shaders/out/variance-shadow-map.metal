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

float2 rot_0(float2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float sdBox3_0(float3 p_1, float3 b_0)
{
    float3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, float3(0.0f) )) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f);
}

float sdTorus3_0(float3 p_2, float2 t_0)
{
    return length(float2(length(p_2.xz) - t_0.x, p_2.y)) - t_0.y;
}

float sceneId_0(float3 p_3, float t_1, float thread* id_0)
{
    float d_0 = p_3.y;
    *id_0 = 0.0f;
    float s_1 = length(p_3 - float3(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f)) - 0.69999998807907104f;
    float d_1;
    if(s_1 < d_0)
    {
        *id_0 = 1.0f;
        d_1 = s_1;
    }
    else
    {
        d_1 = d_0;
    }
    float3 _S3 = p_3 - float3(0.34999999403953552f, 0.55000001192092896f, -0.89999997615814209f);
    thread float3 b_1 = _S3;
    b_1.xz = rot_0(_S3.xz, t_1 * 0.40000000596046448f);
    float bx_0 = sdBox3_0(b_1, float3(0.5f, 0.55000001192092896f, 0.5f)) - 0.039999999105930328f;
    if(bx_0 < d_1)
    {
        *id_0 = 2.0f;
        d_1 = bx_0;
    }
    float3 _S4 = p_3 - float3(1.3500000238418579f, 0.31999999284744263f, 0.55000001192092896f);
    thread float3 o_0 = _S4;
    o_0.xy = rot_0(_S4.xy, 0.89999997615814209f + 0.30000001192092896f * sin(t_1 * 0.5f));
    float tr_0 = sdTorus3_0(o_0, float2(0.44999998807907104f, 0.18000000715255737f));
    if(tr_0 < d_1)
    {
        *id_0 = 3.0f;
        d_1 = tr_0;
    }
    return d_1;
}

float sceneSdf_0(float3 p_4, float t_2)
{
    thread float id_1;
    return sceneId_0(p_4, t_2, &id_1);
}

float sceneTrace_0(float3 ro_1, float3 rd_0, float t_3)
{
    int i_0 = int(0);
    float d_2 = 0.0f;
    for(;;)
    {
        if(i_0 < int(96))
        {
        }
        else
        {
            break;
        }
        float h_0 = sceneSdf_0(ro_1 + rd_0 * float3(d_2) , t_3);
        if(h_0 < (0.00079999997979030013f * d_2 + 0.00039999998989515007f))
        {
            return d_2;
        }
        float d_3 = d_2 + h_0;
        if(d_3 > 30.0f)
        {
            break;
        }
        i_0 = i_0 + int(1);
        d_2 = d_3;
    }
    return -1.0f;
}

float3 studioSky_0(float3 rd_1)
{
    float _S5 = rd_1.y;
    float3 _S6 = mix(float3(0.55000001192092896f, 0.62000000476837158f, 0.72000002861022949f), float3(0.15999999642372131f, 0.25999999046325684f, 0.47999998927116394f), float3(saturate(_S5 * 1.3999999761581421f)) );
    float3 c_2;
    if(_S5 < 0.0f)
    {
        c_2 = float3(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_2 = _S6;
    }
    return c_2;
}

float3 sceneNormal_0(float3 p_5, float t_4)
{
    float3 _S7 = float3(0.001500000013038516f, 0.0f, 0.0f);
    float3 _S8 = float3(0.0f, 0.001500000013038516f, 0.0f);
    float3 _S9 = float3(0.0f, 0.0f, 0.001500000013038516f);
    return normalize(float3(sceneSdf_0(p_5 + _S7, t_4) - sceneSdf_0(p_5 - _S7, t_4), sceneSdf_0(p_5 + _S8, t_4) - sceneSdf_0(p_5 - _S8, t_4), sceneSdf_0(p_5 + _S9, t_4) - sceneSdf_0(p_5 - _S9, t_4)));
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 floorCheck_0(float3 p_6)
{
    return mix(float3(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), float3(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), float3(modf1_0(floor(p_6.x) + floor(p_6.z), 2.0f)) );
}

float3 sceneAlbedo_0(float3 p_7, float id_2)
{
    if(id_2 < 0.5f)
    {
        return floorCheck_0(p_7);
    }
    if(id_2 < 1.5f)
    {
        return float3(0.85000002384185791f, 0.25f, 0.18000000715255737f);
    }
    if(id_2 < 2.5f)
    {
        return float3(0.89999997615814209f, 0.72000002861022949f, 0.25f);
    }
    return float3(0.20000000298023224f, 0.55000001192092896f, 0.75f);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float dd_0;
    float depth_0;
    float3 ro_2 = float3(0.0f, 2.5999999046325684f, 5.1999998092651367f);
    float3 rd_2 = lookDir_0(ro_2, float3(0.0f, 0.40000000596046448f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.7999999523162842f));
    float d_4 = sceneTrace_0(ro_2, rd_2, time_0);
    float3 _S10 = studioSky_0(rd_2);
    float3 l_0 = normalize(float3(0.69999998807907104f, 0.80000001192092896f, 0.40000000596046448f));
    float3 col_0;
    if(d_4 > 0.0f)
    {
        float3 p_8 = ro_2 + rd_2 * float3(d_4) ;
        thread float id_3;
        float _S11 = sceneId_0(p_8, time_0, &id_3);
        float3 n_0 = sceneNormal_0(p_8, time_0);
        float3 tx_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), l_0));
        float3 _S12 = cross(l_0, tx_0);
        float3 lp_0 = p_8 + n_0 * float3(0.0099999997764825821f) ;
        float recv_0 = - dot(lp_0, l_0);
        int i_1 = int(0);
        float m1_0 = 0.0f;
        float m2_0 = 0.0f;
        for(;;)
        {
            if(i_1 < int(25))
            {
            }
            else
            {
                break;
            }
            float fi_0 = float(i_1);
            float a_1 = fi_0 * 2.3999629020690918f;
            float3 _S13 = normalize(l_0 + (tx_0 * float3(cos(a_1))  + _S12 * float3(sin(a_1)) ) * float3((sqrt((fi_0 + 0.5f) / 25.0f) * 0.18000000715255737f)) );
            int j_0 = int(0);
            dd_0 = 0.0099999997764825821f;
            for(;;)
            {
                if(j_0 < int(48))
                {
                }
                else
                {
                    depth_0 = 20.0f;
                    break;
                }
                float3 _S14 = lp_0 + _S13 * float3(dd_0) ;
                float h_1 = sceneSdf_0(_S14, time_0);
                if(h_1 < 0.0010000000474974513f)
                {
                    depth_0 = - dot(_S14, l_0);
                    break;
                }
                float dd_1 = dd_0 + h_1;
                if(dd_1 > 10.0f)
                {
                    depth_0 = 20.0f;
                    break;
                }
                j_0 = j_0 + int(1);
                dd_0 = dd_1;
            }
            float m1_1 = m1_0 + depth_0;
            float m2_1 = m2_0 + depth_0 * depth_0;
            i_1 = i_1 + int(1);
            m1_0 = m1_1;
            m2_0 = m2_1;
        }
        float m1_2 = m1_0 / 25.0f;
        float _S15 = max(m2_0 / 25.0f - m1_2 * m1_2, 0.00039999998989515007f);
        float diff_0 = recv_0 - m1_2;
        float pmax_0 = _S15 / (_S15 + diff_0 * diff_0);
        if(recv_0 <= m1_2)
        {
            dd_0 = 1.0f;
        }
        else
        {
            dd_0 = pmax_0;
        }
        if((fragCoord_0.x) > (res_0.x * 0.5f))
        {
            dd_0 = saturate((dd_0 - 0.30000001192092896f) / 0.69999998807907104f);
        }
        col_0 = sceneAlbedo_0(p_8, id_3) * float3((0.15000000596046448f + 0.85000002384185791f * saturate(dot(n_0, l_0)) * dd_0)) ;
    }
    else
    {
        col_0 = _S10;
    }
    if((abs(fragCoord_0.x - res_0.x * 0.5f)) < 1.0f)
    {
        col_0 = float3(1.0f, 1.0f, 1.0f);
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
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S16 = pos_0.x;
    float _S17;
    if((u_1->flipY_0) > 0.5f)
    {
        _S17 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    pixelOutput_0 _S18 = { shade_0(float2(_S16, _S17), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S18;
}

