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

float cliffSdf_0(float3 p_3)
{
    return min(p_3.y + 1.0f, length(p_3 * float3(0.80000001192092896f, 1.0f, 0.89999997615814209f)) - 1.2999999523162842f + (fbm3_0(p_3 * float3(1.6000000238418579f) ) - 0.5f) * 0.69999998807907104f + (fbm3_0(p_3 * float3(4.0f) ) - 0.5f) * 0.15000000596046448f);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float2 hash22_0(float2 p_4)
{
    float _S10 = p_4.x;
    float3 q_0 = fract(float3(_S10, p_4.y, _S10) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(float2 p_5)
{
    float _S11 = p_5.x;
    float3 q_2 = fract(float3(_S11, p_5.y, _S11) * float3(0.1031000018119812f) );
    float3 q_3 = q_2 + float3(dot(q_2, q_2.yzx + float3(33.330001831054688f) )) ;
    return fract((q_3.x + q_3.y) * q_3.z);
}

float vnoise_0(float2 p_6)
{
    float2 i_2 = floor(p_6);
    float2 f_2 = fract(p_6);
    float2 u_1 = f_2 * f_2 * (float2(3.0f)  - float2(2.0f)  * f_2);
    float _S12 = u_1.x;
    return mix(mix(hash21_0(i_2), hash21_0(i_2 + float2(1.0f, 0.0f)), _S12), mix(hash21_0(i_2 + float2(0.0f, 1.0f)), hash21_0(i_2 + float2(1.0f, 1.0f)), _S12), u_1.y);
}

float2 rot_0(float2 p_7, float a_2)
{
    float c_2 = cos(a_2);
    float s_2 = sin(a_2);
    float _S13 = p_7.x;
    float _S14 = p_7.y;
    return float2(c_2 * _S13 - s_2 * _S14, s_2 * _S13 + c_2 * _S14);
}

float fbm_0(float2 p_8)
{
    float2 _S15 = p_8;
    int i_3 = int(0);
    float a_3 = 0.5f;
    float s_3 = 0.0f;
    for(;;)
    {
        if(i_3 < int(5))
        {
        }
        else
        {
            break;
        }
        float s_4 = s_3 + a_3 * vnoise_0(_S15);
        float2 _S16 = rot_0(_S15, 0.5f) * float2(2.0199999809265137f)  + float2(17.0f) ;
        float a_4 = a_3 * 0.5f;
        int _S17 = i_3 + int(1);
        _S15 = _S16;
        i_3 = _S17;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

float stonePattern_0(float2 uv_1)
{
    float2 _S18 = floor(uv_1);
    float2 _S19 = fract(uv_1);
    float md_0 = 8.0f;
    float md2_0 = 8.0f;
    float id_0 = 0.0f;
    int y_0 = int(-1);
    for(;;)
    {
        if(y_0 <= int(1))
        {
        }
        else
        {
            break;
        }
        float md_1 = md_0;
        float md2_1 = md2_0;
        float id_1 = id_0;
        int x_0 = int(-1);
        for(;;)
        {
            if(x_0 <= int(1))
            {
            }
            else
            {
                break;
            }
            float2 g_0 = float2(float(x_0), float(y_0));
            float2 _S20 = _S18 + g_0;
            float2 r_1 = g_0 + hash22_0(_S20) - _S19;
            float d_0 = dot(r_1, r_1);
            if(d_0 < md_1)
            {
                float _S21 = hash21_0(_S20);
                float _S22 = md_1;
                md_1 = d_0;
                md2_1 = _S22;
                id_1 = _S21;
            }
            else
            {
                float md2_2;
                if(d_0 < md2_1)
                {
                    md2_2 = d_0;
                }
                else
                {
                    md2_2 = md2_1;
                }
                md2_1 = md2_2;
            }
            x_0 = x_0 + int(1);
        }
        int _S23 = y_0 + int(1);
        md_0 = md_1;
        md2_0 = md2_1;
        id_0 = id_1;
        y_0 = _S23;
    }
    return (0.44999998807907104f + 0.40000000596046448f * id_0) * (0.34999999403953552f + 0.64999997615814209f * smoothstep(0.0f, 0.079999998211860657f, sqrt(md2_0) - sqrt(md_0))) * (0.85000002384185791f + 0.30000001192092896f * fbm_0(uv_1 * float2(5.0f) ));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float a_5 = time_0 * 0.25f;
    float3 ro_1 = float3(sin(a_5) * 4.0f, 1.2999999523162842f, cos(a_5) * 4.0f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.7000000476837158f));
    float3 sky_0 = mix(float3(0.69999998807907104f, 0.75f, 0.80000001192092896f), float3(0.30000001192092896f, 0.44999998807907104f, 0.69999998807907104f), float3(saturate(rd_0.y + 0.30000001192092896f)) );
    int i_4 = int(0);
    float d_1 = 0.0f;
    for(;;)
    {
        if(i_4 < int(100))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_0 = cliffSdf_0(ro_1 + rd_0 * float3(d_1) );
        if(h_0 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_2 = d_1 + h_0 * 0.80000001192092896f;
        if(d_2 > 14.0f)
        {
            hit_0 = 0.0f;
            d_1 = d_2;
            break;
        }
        i_4 = i_4 + int(1);
        d_1 = d_2;
    }
    if(hit_0 < 0.5f)
    {
        return float4(gammaOut_0(sky_0), 1.0f);
    }
    float3 p_9 = ro_1 + rd_0 * float3(d_1) ;
    float3 _S24 = float3(0.0020000000949949026f, 0.0f, 0.0f);
    float3 _S25 = float3(0.0f, 0.0020000000949949026f, 0.0f);
    float3 _S26 = float3(0.0f, 0.0f, 0.0020000000949949026f);
    float3 n_0 = normalize(float3(cliffSdf_0(p_9 + _S24) - cliffSdf_0(p_9 - _S24), cliffSdf_0(p_9 + _S25) - cliffSdf_0(p_9 - _S25), cliffSdf_0(p_9 + _S26) - cliffSdf_0(p_9 - _S26)));
    float3 w_0 = pow(abs(n_0), float3(4.0f, 4.0f, 4.0f));
    float3 w_1 = w_0 / float3((w_0.x + w_0.y + w_0.z)) ;
    float2 _S27 = float2(1.5f) ;
    float2 _S28 = p_9.xz;
    float _S29 = stonePattern_0(p_9.zy * _S27) * w_1.x + stonePattern_0(_S28 * _S27) * w_1.y + stonePattern_0(p_9.xy * _S27) * w_1.z;
    bool _S30 = (p_9.y) < -0.99000000953674316f;
    float3 tint_0;
    if(_S30)
    {
        tint_0 = float3(0.34999999403953552f, 0.40000000596046448f, 0.25f);
    }
    else
    {
        tint_0 = float3(0.62000000476837158f, 0.51999998092651367f, 0.41999998688697815f);
    }
    float s_5;
    if(_S30)
    {
        s_5 = 0.60000002384185791f + 0.40000000596046448f * fbm_0(_S28 * float2(3.0f) );
    }
    else
    {
        s_5 = _S29;
    }
    return float4(gammaOut_0(tint_0 * float3(s_5)  * float3(1.6000000238418579f)  * float3((0.25f + 0.85000002384185791f * saturate(dot(n_0, normalize(float3(0.5f, 0.80000001192092896f, 0.30000001192092896f)))))) ), 1.0f);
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
    Uniforms_0 constant* u_2;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_3 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_2 = u_3;
    float _S31 = pos_0.x;
    float _S32;
    if((u_3->flipY_0) > 0.5f)
    {
        _S32 = (&kernelContext_0)->u_2->resolution_0.y - pos_0.y;
    }
    else
    {
        _S32 = pos_0.y;
    }
    pixelOutput_0 _S33 = { shade_0(float2(_S31, _S32), (&kernelContext_0)->u_2->resolution_0, (&kernelContext_0)->u_2->time_1) };
    return _S33;
}

