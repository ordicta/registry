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

float3 lookDir_0(float3 ro_5, float3 ta_1, float3 c_2)
{
    float3 f_1 = normalize(ta_1 - ro_5);
    float3 r_2 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_1));
    return normalize(r_2 * float3(c_2.x)  + cross(f_1, r_2) * float3(c_2.y)  + f_1 * float3(c_2.z) );
}

float2 rot_0(float2 p_4, float a_0)
{
    float c_3 = cos(a_0);
    float s_0 = sin(a_0);
    float _S11 = p_4.x;
    float _S12 = p_4.y;
    return float2(c_3 * _S11 - s_0 * _S12, s_0 * _S11 + c_3 * _S12);
}

float dotGrid_0(float2 frag_1, float angle_0, float scale_0, float value_0)
{
    float r_3 = sqrt(saturate(1.0f - value_0)) * 0.72000002861022949f;
    return smoothstep(r_3 + 0.059999998658895493f, r_3 - 0.059999998658895493f, length(fract(rot_0(frag_1, angle_0) / float2(scale_0) ) - float2(0.5f) ));
}

float4 shade_0(float2 fragCoord_0, float2 res_1, float time_0)
{
    thread float d_0;
    float3 c_4 = studioPixel_0(fragCoord_0, res_1, time_0, &d_0);
    float _S13 = res_1.y;
    float3 ro_6 = float3(0.0f, 2.0f, 5.1999998092651367f);
    Hit_0 h_3 = studioHit_0(ro_6, lookDir_0(ro_6, float3(0.10000000149011612f, 0.5f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_1) / float2(_S13) , 1.7999999523162842f)), time_0);
    float3 base_0;
    if((h_3.id_0) < 0.0f)
    {
        base_0 = float3(0.75f, 0.85000002384185791f, 1.0f);
    }
    else
    {
        base_0 = studioAlbedo_0(h_3.p_0, h_3.id_0);
    }
    float lum_0 = dot(c_4, float3(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f));
    float band_0;
    if(lum_0 < 0.25f)
    {
        band_0 = 0.20000000298023224f;
    }
    else
    {
        if(lum_0 < 0.5f)
        {
            band_0 = 0.5f;
        }
        else
        {
            if(lum_0 < 0.80000001192092896f)
            {
                band_0 = 0.77999997138977051f;
            }
            else
            {
                band_0 = 1.0f;
            }
        }
    }
    float scale_1 = _S13 / 42.0f;
    thread float3 dots_0;
    dots_0.x = dotGrid_0(fragCoord_0, 0.25999999046325684f, scale_1, band_0 * (0.60000002384185791f + 0.40000000596046448f * base_0.x));
    dots_0.y = dotGrid_0(fragCoord_0, 1.309999942779541f, scale_1, band_0 * (0.60000002384185791f + 0.40000000596046448f * base_0.y));
    dots_0.z = dotGrid_0(fragCoord_0, 0.79000002145767212f, scale_1, band_0 * (0.60000002384185791f + 0.40000000596046448f * base_0.z));
    float3 col_2 = mix(float3(0.98000001907348633f, 0.95999997854232788f, 0.89999997615814209f), base_0 * float3(0.55000001192092896f) , float3(max(dots_0.x, max(dots_0.y, dots_0.z))) );
    float2 _S14 = float2(1.5f, 0.0f);
    thread float d1_0;
    float3 _S15 = studioPixel_0(fragCoord_0 + _S14, res_1, time_0, &d1_0);
    thread float d2_0;
    float3 _S16 = studioPixel_0(fragCoord_0 - _S14, res_1, time_0, &d2_0);
    float2 _S17 = float2(0.0f, 1.5f);
    thread float d3_0;
    float3 _S18 = studioPixel_0(fragCoord_0 + _S17, res_1, time_0, &d3_0);
    thread float d4_0;
    float3 _S19 = studioPixel_0(fragCoord_0 - _S17, res_1, time_0, &d4_0);
    return float4(mix(col_2, float3(0.05000000074505806f, 0.039999999105930328f, 0.079999998211860657f), float3(smoothstep(0.039999999105930328f, 0.10000000149011612f, (abs(d1_0 - d2_0) + abs(d3_0 - d4_0)) / max(min(d_0, 30.0f), 0.10000000149011612f))) ), 1.0f);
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
    float _S20 = pos_0.x;
    float _S21;
    if((u_1->flipY_0) > 0.5f)
    {
        _S21 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S21 = pos_0.y;
    }
    pixelOutput_0 _S22 = { shade_0(float2(_S20, _S21), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S22;
}

