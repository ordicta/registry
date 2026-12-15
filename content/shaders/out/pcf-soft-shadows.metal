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

float sceneShadow_0(float3 p_6, float3 l_0, float t_5, float k_0)
{
    float res_0 = 1.0f;
    int i_1 = int(0);
    float h_1 = 0.019999999552965164f;
    for(;;)
    {
        if(i_1 < int(40))
        {
        }
        else
        {
            break;
        }
        float d_4 = sceneSdf_0(p_6 + l_0 * float3(h_1) , t_5);
        float _S10 = min(res_0, k_0 * d_4 / h_1);
        float h_2 = h_1 + clamp(d_4, 0.0099999997764825821f, 0.25f);
        bool _S11;
        if(_S10 < 0.0020000000949949026f)
        {
            _S11 = true;
        }
        else
        {
            _S11 = h_2 > 8.0f;
        }
        if(_S11)
        {
            res_0 = _S10;
            break;
        }
        int _S12 = i_1 + int(1);
        res_0 = _S10;
        i_1 = _S12;
        h_1 = h_2;
    }
    return saturate(res_0);
}

float hash21_0(float2 p_7)
{
    float _S13 = p_7.x;
    float3 q_1 = fract(float3(_S13, p_7.y, _S13) * float3(0.1031000018119812f) );
    float3 q_2 = q_1 + float3(dot(q_1, q_1.yzx + float3(33.330001831054688f) )) ;
    return fract((q_2.x + q_2.y) * q_2.z);
}

float pcfShadow_0(float3 p_8, float3 l_1, float t_6, int taps_0)
{
    float sum_0;
    if(taps_0 == int(1))
    {
        if((sceneShadow_0(p_8, l_1, t_6, 1000.0f)) > 0.5f)
        {
            sum_0 = 1.0f;
        }
        else
        {
            sum_0 = 0.0f;
        }
        return sum_0;
    }
    float3 up_0;
    if((abs(l_1.y)) < 0.99000000953674316f)
    {
        up_0 = float3(0.0f, 1.0f, 0.0f);
    }
    else
    {
        up_0 = float3(1.0f, 0.0f, 0.0f);
    }
    float3 tx_0 = normalize(cross(up_0, l_1));
    float3 _S14 = cross(l_1, tx_0);
    float _S15 = hash21_0(p_8.xz * float2(100.0f) ) * 6.2831854820251465f;
    int i_2 = int(0);
    sum_0 = 0.0f;
    for(;;)
    {
        if(i_2 < int(16))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_2);
        float a_1 = fi_0 * 2.3999629020690918f + _S15;
        float _S16;
        if((sceneShadow_0(p_8 + l_1 * float3(0.0099999997764825821f) , normalize(l_1 * float3(4.0f)  + (tx_0 * float3(cos(a_1))  + _S14 * float3(sin(a_1)) ) * float3((sqrt((fi_0 + 0.5f) / 16.0f) * 0.059999998658895493f)) ), t_6, 1000.0f)) > 0.5f)
        {
            _S16 = 1.0f;
        }
        else
        {
            _S16 = 0.0f;
        }
        float sum_1 = sum_0 + _S16;
        i_2 = i_2 + int(1);
        sum_0 = sum_1;
    }
    return sum_0 / 16.0f;
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 floorCheck_0(float3 p_9)
{
    return mix(float3(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), float3(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), float3(modf1_0(floor(p_9.x) + floor(p_9.z), 2.0f)) );
}

float3 sceneAlbedo_0(float3 p_10, float id_2)
{
    if(id_2 < 0.5f)
    {
        return floorCheck_0(p_10);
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

float4 shade_0(float2 fragCoord_0, float2 res_1, float time_0)
{
    float3 ro_2 = float3(0.0f, 2.4000000953674316f, 5.1999998092651367f);
    float3 rd_2 = lookDir_0(ro_2, float3(0.0f, 0.40000000596046448f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_1) / float2(res_1.y) , 1.7999999523162842f));
    float d_5 = sceneTrace_0(ro_2, rd_2, time_0);
    float3 _S17 = studioSky_0(rd_2);
    float3 l_2 = normalize(float3(0.89999997615814209f * sin(time_0 * 0.20000000298023224f) + 0.30000001192092896f, 0.69999998807907104f, 0.5f));
    float3 col_0;
    if(d_5 > 0.0f)
    {
        float3 p_11 = ro_2 + rd_2 * float3(d_5) ;
        thread float id_3;
        float _S18 = sceneId_0(p_11, time_0, &id_3);
        float3 n_0 = sceneNormal_0(p_11, time_0);
        int taps_1;
        if((fragCoord_0.x) < (res_1.x * 0.5f))
        {
            taps_1 = int(1);
        }
        else
        {
            taps_1 = int(16);
        }
        col_0 = sceneAlbedo_0(p_11, id_3) * float3((0.15000000596046448f + 0.85000002384185791f * saturate(dot(n_0, l_2)) * pcfShadow_0(p_11 + n_0 * float3(0.0099999997764825821f) , l_2, time_0, taps_1))) ;
    }
    else
    {
        col_0 = _S17;
    }
    if((abs(fragCoord_0.x - res_1.x * 0.5f)) < 1.0f)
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
    float _S19 = pos_0.x;
    float _S20;
    if((u_1->flipY_0) > 0.5f)
    {
        _S20 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    pixelOutput_0 _S21 = { shade_0(float2(_S19, _S20), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S21;
}

