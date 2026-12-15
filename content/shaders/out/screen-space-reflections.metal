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

float sphHit_0(float3 ro_1, float3 rd_0, float3 c_1, float r_1)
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
    float3 c_2;
    if(_S7 < 0.0f)
    {
        c_2 = float3(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_2 = _S8;
    }
    return c_2;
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

float hash21_0(float2 p_4)
{
    float _S10 = p_4.x;
    float3 q_0 = fract(float3(_S10, p_4.y, _S10) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_5)
{
    float2 i_0 = floor(p_5);
    float2 f_1 = fract(p_5);
    float2 u_0 = f_1 * f_1 * (float2(3.0f)  - float2(2.0f)  * f_1);
    float _S11 = u_0.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + float2(1.0f, 0.0f)), _S11), mix(hash21_0(i_0 + float2(0.0f, 1.0f)), hash21_0(i_0 + float2(1.0f, 1.0f)), _S11), u_0.y);
}

float2 rot_0(float2 p_6, float a_0)
{
    float c_3 = cos(a_0);
    float s_0 = sin(a_0);
    float _S12 = p_6.x;
    float _S13 = p_6.y;
    return float2(c_3 * _S12 - s_0 * _S13, s_0 * _S12 + c_3 * _S13);
}

float fbm_0(float2 p_7)
{
    float2 _S14 = p_7;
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
        float s_2 = s_1 + a_1 * vnoise_0(_S14);
        float2 _S15 = rot_0(_S14, 0.5f) * float2(2.0199999809265137f)  + float2(17.0f) ;
        float a_2 = a_1 * 0.5f;
        int _S16 = i_1 + int(1);
        _S14 = _S15;
        i_1 = _S16;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float3 ssrProject_0(float3 p_8, float3 ro_4, float2 res_0, float thread* depth_1)
{
    float3 fw_0 = normalize(float3(0.10000000149011612f, 0.5f, 0.0f) - ro_4);
    float3 rt_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), fw_0));
    float3 rel_0 = p_8 - ro_4;
    float _S17 = dot(rel_0, rt_0);
    float _S18 = dot(rel_0, cross(fw_0, rt_0));
    float _S19 = dot(rel_0, fw_0);
    *depth_1 = _S19;
    return float3((float2(_S17, _S18) / float2(_S19)  * float2(1.7999999523162842f)  * float2(res_0.y)  + res_0) * float2(0.5f) , _S19);
}

float viewDepth_0(float2 frag_0, float2 res_1, float3 ro_5, float t_4)
{
    float3 _S20 = float3(0.10000000149011612f, 0.5f, 0.0f);
    float3 rd_4 = lookDir_0(ro_5, _S20, camRay_0((float2(2.0f)  * frag_0 - res_1) / float2(res_1.y) , 1.7999999523162842f));
    thread float d_0;
    float3 _S21 = studioColour_0(ro_5, rd_4, t_4, &d_0);
    float3 fw_1 = normalize(_S20 - ro_5);
    float _S22;
    if(d_0 > 1.0e+08f)
    {
        _S22 = 1.0e+09f;
    }
    else
    {
        _S22 = d_0 * dot(rd_4, fw_1);
    }
    return _S22;
}

matrix<float,int(3),int(3)>  lookAt_0(float3 ro_6, float3 ta_1)
{
    float3 f_2 = normalize(ta_1 - ro_6);
    float3 r_2 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_2));
    return matrix<float,int(3),int(3)> (r_2, cross(f_2, r_2), f_2);
}

float3 studioPixel_0(float2 frag_1, float2 res_2, float t_5, float thread* depth_2)
{
    float3 ro_7 = float3(0.0f, 2.0f, 5.1999998092651367f);
    float3 _S23 = studioColour_0(ro_7, (((camRay_0((float2(2.0f)  * frag_1 - res_2) / float2(res_2.y) , 1.7999999523162842f)) * (lookAt_0(ro_7, float3(0.10000000149011612f, 0.5f, 0.0f))))), t_5, depth_2);
    return _S23;
}

float3 tonemap_0(float3 c_4)
{
    float3 _S24 = max(c_4, float3(0.0f) );
    return _S24 / (float3(1.0f)  + _S24);
}

float3 gammaOut_0(float3 c_5)
{
    return pow(saturate(c_5), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_3, float time_0)
{
    float hitT_0;
    float2 _S25 = float2(2.0f) ;
    float3 ro_8 = float3(0.0f, 2.0f, 5.1999998092651367f);
    float3 rd_5 = lookDir_0(ro_8, float3(0.10000000149011612f, 0.5f, 0.0f), camRay_0((_S25 * fragCoord_0 - res_3) / float2(res_3.y) , 1.7999999523162842f));
    thread float d_1;
    float3 col_2 = studioColour_0(ro_8, rd_5, time_0, &d_1);
    Hit_0 h_3 = studioHit_0(ro_8, rd_5, time_0);
    bool _S26;
    if((h_3.id_0) >= -0.5f)
    {
        _S26 = (h_3.id_0) < 0.5f;
    }
    else
    {
        _S26 = false;
    }
    float3 col_3;
    if(_S26)
    {
        float3 n_1 = float3(0.0f, 1.0f, 0.0f);
        float rough_0 = (fbm_0(h_3.p_0.xz * _S25) - 0.5f) * 0.059999998658895493f;
        float3 rr_1 = normalize(reflect(rd_5, n_1) + float3(rough_0, 0.0f, rough_0 * 0.69999998807907104f));
        float prev_0 = 0.0f;
        int i_2 = int(0);
        float t_6 = 0.079999998211860657f;
        float step0_0 = 0.079999998211860657f;
        for(;;)
        {
            if(i_2 < int(60))
            {
            }
            else
            {
                hitT_0 = -1.0f;
                break;
            }
            thread float sd_0;
            float3 sp_0 = ssrProject_0(h_3.p_0 + rr_1 * float3(t_6) , ro_8, res_3, &sd_0);
            float sceneD_0 = viewDepth_0(sp_0.xy, res_3, ro_8, time_0);
            if(sd_0 > sceneD_0)
            {
                _S26 = sceneD_0 > 0.0f;
            }
            else
            {
                _S26 = false;
            }
            bool _S27;
            if(_S26)
            {
                _S27 = (sd_0 - sceneD_0) < 0.60000002384185791f;
            }
            else
            {
                _S27 = false;
            }
            if(_S27)
            {
                hitT_0 = t_6;
                break;
            }
            float t_7 = t_6 + step0_0;
            float step0_1 = step0_0 * 1.059999942779541f;
            int _S28 = i_2 + int(1);
            prev_0 = t_6;
            t_6 = t_7;
            i_2 = _S28;
            step0_0 = step0_1;
        }
        if(hitT_0 > 0.0f)
        {
            float a_3 = prev_0;
            float b_1 = hitT_0;
            i_2 = int(0);
            for(;;)
            {
                if(i_2 < int(6))
                {
                }
                else
                {
                    break;
                }
                float mid_0 = 0.5f * (a_3 + b_1);
                thread float sd_1;
                float3 sp_1 = ssrProject_0(h_3.p_0 + rr_1 * float3(mid_0) , ro_8, res_3, &sd_1);
                if(sd_1 > (viewDepth_0(sp_1.xy, res_3, ro_8, time_0)))
                {
                    b_1 = mid_0;
                }
                else
                {
                    a_3 = mid_0;
                }
                i_2 = i_2 + int(1);
            }
            thread float sd_2;
            float2 _S29 = ssrProject_0(h_3.p_0 + rr_1 * float3(b_1) , ro_8, res_3, &sd_2).xy;
            float2 suv_0 = _S29 / res_3;
            float _S30 = suv_0.x;
            float _S31 = suv_0.y;
            thread float dd_0;
            col_3 = mix(col_2, studioPixel_0(_S29, res_3, time_0, &dd_0) * float3(0.89999997615814209f) , float3((0.85000002384185791f * (smoothstep(0.0f, 0.079999998211860657f, _S30) * smoothstep(0.0f, 0.079999998211860657f, 1.0f - _S30) * smoothstep(0.0f, 0.079999998211860657f, _S31) * smoothstep(0.0f, 0.079999998211860657f, 1.0f - _S31)) * (0.55000001192092896f + 0.44999998807907104f * (0.25f + 0.75f * pow(1.0f - saturate(dot(- rd_5, n_1)), 3.0f))))) );
        }
        else
        {
            col_3 = col_2;
        }
    }
    else
    {
        col_3 = col_2;
    }
    return float4(gammaOut_0(tonemap_0(col_3 * float3(1.2000000476837158f) )), 1.0f);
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
    float _S32 = pos_0.x;
    float _S33;
    if((u_2->flipY_0) > 0.5f)
    {
        _S33 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S33 = pos_0.y;
    }
    pixelOutput_0 _S34 = { shade_0(float2(_S32, _S33), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S34;
}

