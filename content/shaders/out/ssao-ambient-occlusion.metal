#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
matrix<float,int(3),int(3)>  lookAt_0(float3 ro_0, float3 ta_0)
{
    float3 f_0 = normalize(ta_0 - ro_0);
    float3 r_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_0));
    return matrix<float,int(3),int(3)> (r_0, cross(f_0, r_0), f_0);
}

float3 camRay_0(float2 uv_0, float fov_0)
{
    return normalize(float3(uv_0, fov_0));
}

float sphHit_0(float3 ro_1, float3 rd_0, float3 c_0, float r_1)
{
    float3 oc_0 = ro_1 - c_0;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if(h_0 < 0.0f)
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

struct Hit_0
{
    float t_0;
    float3 p_0;
    float3 n_0;
    float id_0;
};

Hit_0 studioHit_0(float3 ro_2, float3 rd_1, float t_1)
{
    thread Hit_0 h_1;
    (&h_1)->t_0 = 1.0e+09f;
    (&h_1)->id_0 = -1.0f;
    (&h_1)->p_0 = float3(0.0f, 0.0f, 0.0f);
    float3 _S1 = float3(0.0f, 1.0f, 0.0f);
    (&h_1)->n_0 = _S1;
    float _S2 = rd_1.y;
    bool _S3;
    if(_S2 < -9.9999997473787516e-05f)
    {
        float tp_0 = - ro_2.y / _S2;
        if(tp_0 > 0.0f)
        {
            _S3 = tp_0 < ((&h_1)->t_0);
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            (&h_1)->t_0 = tp_0;
            (&h_1)->id_0 = 0.0f;
            (&h_1)->n_0 = _S1;
        }
    }
    float3 c1_0 = float3(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f);
    float s1_0 = sphHit_0(ro_2, rd_1, c1_0, 0.69999998807907104f);
    if(s1_0 > 0.0f)
    {
        _S3 = s1_0 < ((&h_1)->t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        (&h_1)->t_0 = s1_0;
        (&h_1)->id_0 = 1.0f;
        float3 _S4 = ro_2 + rd_1 * float3(s1_0) ;
        (&h_1)->p_0 = _S4;
        (&h_1)->n_0 = (_S4 - c1_0) / float3(0.69999998807907104f) ;
    }
    float3 c2_0 = float3(0.60000002384185791f + 0.30000001192092896f * sin(t_1 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f);
    float s2_0 = sphHit_0(ro_2, rd_1, c2_0, 0.55000001192092896f);
    if(s2_0 > 0.0f)
    {
        _S3 = s2_0 < ((&h_1)->t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        (&h_1)->t_0 = s2_0;
        (&h_1)->id_0 = 2.0f;
        float3 _S5 = ro_2 + rd_1 * float3(s2_0) ;
        (&h_1)->p_0 = _S5;
        (&h_1)->n_0 = (_S5 - c2_0) / float3(0.55000001192092896f) ;
    }
    float3 c3_0 = float3(1.5f, 0.40000000596046448f, 0.80000001192092896f);
    float s3_0 = sphHit_0(ro_2, rd_1, c3_0, 0.40000000596046448f);
    if(s3_0 > 0.0f)
    {
        _S3 = s3_0 < ((&h_1)->t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        (&h_1)->t_0 = s3_0;
        (&h_1)->id_0 = 3.0f;
        float3 _S6 = ro_2 + rd_1 * float3(s3_0) ;
        (&h_1)->p_0 = _S6;
        (&h_1)->n_0 = (_S6 - c3_0) / float3(0.40000000596046448f) ;
    }
    if(((&h_1)->id_0) == 0.0f)
    {
        (&h_1)->p_0 = ro_2 + rd_1 * float3((&h_1)->t_0) ;
    }
    return h_1;
}

float3 studioSky_0(float3 rd_2)
{
    float _S7 = rd_2.y;
    float3 _S8 = mix(float3(0.55000001192092896f, 0.62000000476837158f, 0.72000002861022949f), float3(0.15999999642372131f, 0.25999999046325684f, 0.47999998927116394f), float3(saturate(_S7 * 1.3999999761581421f)) );
    float3 c_1;
    if(_S7 < 0.0f)
    {
        c_1 = float3(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_1 = _S8;
    }
    return c_1;
}

float sphShadow_0(float3 p_1, float3 l_0, float t_2)
{
    float3 o_0 = p_1 + l_0 * float3(0.0099999997764825821f) ;
    float sh_0;
    if((sphHit_0(o_0, l_0, float3(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f), 0.69999998807907104f)) > 0.0f)
    {
        sh_0 = 0.0f;
    }
    else
    {
        sh_0 = 1.0f;
    }
    if((sphHit_0(o_0, l_0, float3(0.60000002384185791f + 0.30000001192092896f * sin(t_2 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f), 0.55000001192092896f)) > 0.0f)
    {
        sh_0 = 0.0f;
    }
    if((sphHit_0(o_0, l_0, float3(1.5f, 0.40000000596046448f, 0.80000001192092896f), 0.40000000596046448f)) > 0.0f)
    {
        sh_0 = 0.0f;
    }
    return sh_0;
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 floorCheck_0(float3 p_2)
{
    return mix(float3(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), float3(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), float3(modf1_0(floor(p_2.x) + floor(p_2.z), 2.0f)) );
}

float3 studioAlbedo_0(float3 p_3, float id_1)
{
    if(id_1 < 0.5f)
    {
        return floorCheck_0(p_3);
    }
    if(id_1 < 1.5f)
    {
        return float3(0.85000002384185791f, 0.2199999988079071f, 0.15999999642372131f);
    }
    if(id_1 < 2.5f)
    {
        return float3(0.92000001668930054f, 0.75f, 0.2199999988079071f);
    }
    return float3(0.18000000715255737f, 0.55000001192092896f, 0.77999997138977051f);
}

float3 studioColour_0(float3 ro_3, float3 rd_3, float t_3, float thread* depth_0)
{
    Hit_0 h_2 = studioHit_0(ro_3, rd_3, t_3);
    *depth_0 = h_2.t_0;
    if((h_2.id_0) < 0.0f)
    {
        *depth_0 = 1.0e+09f;
        return studioSky_0(rd_3) * float3(1.2000000476837158f) ;
    }
    float3 l_1 = normalize(float3(0.5f, 0.85000002384185791f, 0.34999999403953552f));
    float3 _S9 = h_2.p_0 + h_2.n_0 * float3(0.0020000000949949026f) ;
    float sh_1 = sphShadow_0(_S9, l_1, t_3);
    float3 col_0 = studioAlbedo_0(h_2.p_0, h_2.id_0) * float3((0.18000000715255737f + 0.81999999284744263f * saturate(dot(h_2.n_0, l_1)) * sh_1))  + float3((pow(saturate(dot(h_2.n_0, normalize(l_1 - rd_3))), 48.0f) * sh_1 * 0.5f)) ;
    float3 col_1;
    if((h_2.id_0) > 2.5f)
    {
        float3 rr_0 = reflect(rd_3, h_2.n_0);
        Hit_0 h2_0 = studioHit_0(_S9, rr_0, t_3);
        if((h2_0.id_0) < 0.0f)
        {
            col_1 = studioSky_0(rr_0);
        }
        else
        {
            col_1 = studioAlbedo_0(h2_0.p_0, h2_0.id_0) * float3((0.20000000298023224f + 0.80000001192092896f * saturate(dot(h2_0.n_0, l_1)))) ;
        }
        col_1 = mix(col_0, col_1, float3(0.55000001192092896f) );
    }
    else
    {
        col_1 = col_0;
    }
    return col_1;
}

float3 studioPixel_0(float2 frag_0, float2 res_0, float t_4, float thread* depth_1)
{
    float3 ro_4 = float3(0.0f, 2.0f, 5.1999998092651367f);
    float3 _S10 = studioColour_0(ro_4, (((camRay_0((float2(2.0f)  * frag_0 - res_0) / float2(res_0.y) , 1.7999999523162842f)) * (lookAt_0(ro_4, float3(0.10000000149011612f, 0.5f, 0.0f))))), t_4, depth_1);
    return _S10;
}

float hash21_0(float2 p_4)
{
    float _S11 = p_4.x;
    float3 q_0 = fract(float3(_S11, p_4.y, _S11) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float aoAt_0(float2 frag_1, float2 res_1, float t_5)
{
    thread float dc_0;
    float3 _S12 = studioPixel_0(frag_1, res_1, t_5, &dc_0);
    if(dc_0 > 1.0e+08f)
    {
        return 1.0f;
    }
    float _S13 = 40.0f * (5.0f / dc_0) * res_1.y / 270.0f;
    float _S14 = hash21_0(frag_1) * 6.2831854820251465f;
    int i_0 = int(0);
    float occ_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(24))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float a_0 = fi_0 * 2.3999629020690918f + _S14;
        thread float ds_0;
        float3 _S15 = studioPixel_0(frag_1 + float2(cos(a_0), sin(a_0)) * float2((_S13 * sqrt((fi_0 + 0.5f) / 24.0f))) , res_1, t_5, &ds_0);
        float occ_1 = occ_0 + step(0.014999999664723873f * dc_0, dc_0 - ds_0) * smoothstep(0.0f, 1.0f, 0.60000002384185791f * dc_0 / (abs(dc_0 - ds_0) * 8.0f + 0.0010000000474974513f));
        i_0 = i_0 + int(1);
        occ_0 = occ_1;
    }
    return 1.0f - occ_0 / 24.0f * 0.94999998807907104f;
}

float3 lookDir_0(float3 ro_5, float3 ta_1, float3 c_2)
{
    float3 f_1 = normalize(ta_1 - ro_5);
    float3 r_2 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_1));
    return normalize(r_2 * float3(c_2.x)  + cross(f_1, r_2) * float3(c_2.y)  + f_1 * float3(c_2.z) );
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_2, float time_0)
{
    int y_1 = int(-1);
    float ao_0 = 0.0f;
    for(;;)
    {
        if(y_1 <= int(1))
        {
        }
        else
        {
            break;
        }
        int x_1 = int(-1);
        for(;;)
        {
            if(x_1 <= int(1))
            {
            }
            else
            {
                break;
            }
            float ao_1 = ao_0 + aoAt_0(fragCoord_0 + float2(float(x_1), float(y_1)) * float2(1.5f) , res_2, time_0);
            x_1 = x_1 + int(1);
            ao_0 = ao_1;
        }
        y_1 = y_1 + int(1);
    }
    float ao_2 = ao_0 / 9.0f;
    float3 ro_6 = float3(0.0f, 2.0f, 5.1999998092651367f);
    float3 rd_4 = lookDir_0(ro_6, float3(0.10000000149011612f, 0.5f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_2) / float2(res_2.y) , 1.7999999523162842f));
    Hit_0 h_3 = studioHit_0(ro_6, rd_4, time_0);
    float3 col_2;
    if((h_3.id_0) < 0.0f)
    {
        col_2 = studioSky_0(rd_4);
    }
    else
    {
        col_2 = studioAlbedo_0(h_3.p_0, h_3.id_0) * float3((0.34999999403953552f + 0.64999997615814209f * saturate(h_3.n_0.y * 0.5f + 0.5f)))  * float3(pow(saturate(ao_2), 2.5f)) ;
    }
    return float4(gammaOut_0(col_2), 1.0f);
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

