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

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float sdBox3_0(float3 p_0, float3 b_0)
{
    float3 q_0 = abs(p_0) - b_0;
    return length(max(q_0, float3(0.0f) )) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f);
}

float hallSdf_0(float3 p_1, float t_0, float thread* id_0)
{
    float d_0 = p_1.y;
    *id_0 = 0.0f;
    thread float3 q_1 = p_1;
    q_1.x = modf1_0(p_1.x + 1.5f, 3.0f) - 1.5f;
    float pil_0 = sdBox3_0(q_1 - float3(0.0f, 1.5f, -1.5f), float3(0.25f, 1.5f, 0.25f));
    float d_1;
    if(pil_0 < d_0)
    {
        *id_0 = 1.0f;
        d_1 = pil_0;
    }
    else
    {
        d_1 = d_0;
    }
    float wall_0 = p_1.z + 3.0f;
    if(wall_0 < d_1)
    {
        *id_0 = 2.0f;
        d_1 = wall_0;
    }
    float sp_0 = length(p_1 - float3(0.80000001192092896f, 0.44999998807907104f, 1.2000000476837158f)) - 0.44999998807907104f;
    if(sp_0 < d_1)
    {
        *id_0 = 3.0f;
        d_1 = sp_0;
    }
    return d_1;
}

float windowLight_0(float3 p_2, float3 l_0)
{
    float3 w_0 = p_2 + l_0 * float3(((-3.0f - p_2.z) / min(l_0.z, -0.0099999997764825821f))) ;
    float _S1 = w_0.y;
    return step(modf1_0(w_0.x + 0.75f, 1.5f), 0.80000001192092896f) * step(0.80000001192092896f, _S1) * step(_S1, 2.5999999046325684f);
}

float hash21_0(float2 p_3)
{
    float _S2 = p_3.x;
    float3 q_2 = fract(float3(_S2, p_3.y, _S2) * float3(0.1031000018119812f) );
    float3 q_3 = q_2 + float3(dot(q_2, q_2.yzx + float3(33.330001831054688f) )) ;
    return fract((q_3.x + q_3.y) * q_3.z);
}

float hash31_0(float3 p_4)
{
    float3 _S3 = fract(p_4 * float3(0.31830990314483643f)  + float3(0.10000000149011612f) ) * float3(17.0f) ;
    float _S4 = _S3.x;
    float _S5 = _S3.y;
    float _S6 = _S3.z;
    return fract(_S4 * _S5 * _S6 * (_S4 + _S5 + _S6));
}

float vnoise3_0(float3 p_5)
{
    float3 i_0 = floor(p_5);
    float3 f_1 = fract(p_5);
    float3 u_0 = f_1 * f_1 * (float3(3.0f)  - float3(2.0f)  * f_1);
    float _S7 = u_0.x;
    float _S8 = u_0.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + float3(1.0f, 0.0f, 0.0f)), _S7), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 0.0f)), _S7), _S8), mix(mix(hash31_0(i_0 + float3(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 0.0f, 1.0f)), _S7), mix(hash31_0(i_0 + float3(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + float3(1.0f, 1.0f, 1.0f)), _S7), _S8), u_0.z);
}

float fbm3_0(float3 p_6)
{
    float3 _S9 = p_6;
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
        float s_1 = s_0 + a_0 * vnoise3_0(_S9);
        float3 _S10 = _S9 * float3(2.0299999713897705f)  + float3(11.699999809265137f) ;
        float a_1 = a_0 * 0.5f;
        int _S11 = i_1 + int(1);
        _S9 = _S10;
        i_1 = _S11;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float3 tonemap_0(float3 c_1)
{
    float3 _S12 = max(c_1, float3(0.0f) );
    return _S12 / (float3(1.0f)  + _S12);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float3 ro_1 = float3(sin(time_0 * 0.15000000596046448f) * 0.60000002384185791f, 1.2000000476837158f, 5.5f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 1.1000000238418579f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.6000000238418579f));
    thread float id_1 = -1.0f;
    int i_2 = int(0);
    float d_2 = 0.0f;
    for(;;)
    {
        if(i_2 < int(90))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_0 = hallSdf_0(ro_1 + rd_0 * float3(d_2) , time_0, &id_1);
        if(h_0 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_3 = d_2 + h_0;
        if(d_3 > 20.0f)
        {
            hit_0 = 0.0f;
            d_2 = d_3;
            break;
        }
        i_2 = i_2 + int(1);
        d_2 = d_3;
    }
    float3 l_1 = normalize(float3(-0.34999999403953552f, 0.25f, -1.0f));
    float3 _S13 = float3(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f);
    float trans_0;
    float3 col_0;
    if(hit_0 > 0.5f)
    {
        float3 p_7 = ro_1 + rd_0 * float3(d_2) ;
        float3 _S14 = float3(0.0020000000949949026f, 0.0f, 0.0f);
        thread float dummy_0;
        float _S15 = hallSdf_0(p_7 + _S14, time_0, &dummy_0);
        float _S16 = hallSdf_0(p_7 - _S14, time_0, &dummy_0);
        float _S17 = _S15 - _S16;
        float3 _S18 = float3(0.0f, 0.0020000000949949026f, 0.0f);
        float _S19 = hallSdf_0(p_7 + _S18, time_0, &dummy_0);
        float _S20 = hallSdf_0(p_7 - _S18, time_0, &dummy_0);
        float _S21 = _S19 - _S20;
        float3 _S22 = float3(0.0f, 0.0f, 0.0020000000949949026f);
        float _S23 = hallSdf_0(p_7 + _S22, time_0, &dummy_0);
        float _S24 = hallSdf_0(p_7 - _S22, time_0, &dummy_0);
        float3 n_0 = normalize(float3(_S17, _S21, _S23 - _S24));
        if(id_1 < 0.5f)
        {
            col_0 = mix(float3(0.30000001192092896f, 0.2800000011920929f, 0.25999999046325684f), float3(0.40000000596046448f, 0.37999999523162842f, 0.34999999403953552f), float3(modf1_0(floor(p_7.x) + floor(p_7.z), 2.0f)) );
        }
        else
        {
            if(id_1 < 1.5f)
            {
                col_0 = float3(0.55000001192092896f, 0.5f, 0.44999998807907104f);
            }
            else
            {
                if(id_1 < 2.5f)
                {
                    col_0 = float3(0.34999999403953552f, 0.33000001311302185f, 0.31999999284744263f);
                }
                else
                {
                    col_0 = float3(0.60000002384185791f, 0.30000001192092896f, 0.20000000298023224f);
                }
            }
        }
        float _S25 = windowLight_0(p_7 + n_0 * float3(0.0099999997764825821f) , l_1) * saturate(dot(n_0, l_1) * 0.5f + 0.5f);
        bool _S26;
        if(id_1 > 1.5f)
        {
            _S26 = id_1 < 2.5f;
        }
        else
        {
            _S26 = false;
        }
        if(_S26)
        {
            if((modf1_0(p_7.x + 0.75f, 1.5f)) < 0.80000001192092896f)
            {
                _S26 = (p_7.y) > 0.80000001192092896f;
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                _S26 = (p_7.y) < 2.5999999046325684f;
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                hit_0 = 6.0f;
            }
            else
            {
                hit_0 = 0.10000000149011612f;
            }
            trans_0 = hit_0;
        }
        else
        {
            trans_0 = _S25;
        }
        col_0 = col_0 * float3((0.079999998211860657f + 0.89999997615814209f * trans_0)) ;
    }
    else
    {
        col_0 = _S13;
        d_2 = 20.0f;
    }
    float3 _S27 = float3(0.0f, 0.0f, 0.0f);
    float _S28 = d_2 / 40.0f;
    float _S29 = hash21_0(fragCoord_0);
    i_2 = int(0);
    trans_0 = 1.0f;
    float3 fog_0 = _S27;
    for(;;)
    {
        if(i_2 < int(40))
        {
        }
        else
        {
            break;
        }
        float3 p_8 = ro_1 + rd_0 * float3(((float(i_2) + _S29) * _S28)) ;
        float a_2 = 1.0f - exp(- (0.34999999403953552f * exp(- max(p_8.y, 0.0f) * 0.5f) * (0.80000001192092896f + 0.40000000596046448f * fbm3_0(p_8 * float3(0.80000001192092896f)  + float3((time_0 * 0.05000000074505806f)) ))) * _S28);
        float3 fog_1 = fog_0 + float3((trans_0 * a_2))  * (float3(1.0f, 0.85000002384185791f, 0.60000002384185791f) * float3(windowLight_0(p_8, l_1))  * float3(1.3999999761581421f)  + float3(0.079999998211860657f, 0.10000000149011612f, 0.14000000059604645f));
        float trans_1 = trans_0 * (1.0f - a_2);
        i_2 = i_2 + int(1);
        trans_0 = trans_1;
        fog_0 = fog_1;
    }
    return float4(gammaOut_0(tonemap_0(col_0 * float3(trans_0)  + fog_0)), 1.0f);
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
    float _S30 = pos_0.x;
    float _S31;
    if((u_2->flipY_0) > 0.5f)
    {
        _S31 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S31 = pos_0.y;
    }
    pixelOutput_0 _S32 = { shade_0(float2(_S30, _S31), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S32;
}

