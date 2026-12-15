#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_1)
{
    float2 i_0 = floor(p_1);
    float2 f_0 = fract(p_1);
    float2 u_0 = f_0 * f_0 * (float2(3.0f)  - float2(2.0f)  * f_0);
    float _S2 = u_0.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + float2(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + float2(0.0f, 1.0f)), hash21_0(i_0 + float2(1.0f, 1.0f)), _S2), u_0.y);
}

float2 rot_0(float2 p_2, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S3 = p_2.x;
    float _S4 = p_2.y;
    return float2(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

float fbm_0(float2 p_3)
{
    float2 _S5 = p_3;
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
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        float2 _S6 = rot_0(_S5, 0.5f) * float2(2.0199999809265137f)  + float2(17.0f) ;
        float a_2 = a_1 * 0.5f;
        int _S7 = i_1 + int(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float3 palette_0(float t_0, float3 a_3, float3 b_0, float3 c_1, float3 d_0)
{
    return a_3 + b_0 * cos(float3(6.2831854820251465f)  * (c_1 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S8 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S8, _S8, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float3 hdrScene_0(float2 p_4, float t_2)
{
    float3 rd_0 = normalize(float3(p_4, 1.3999999761581421f));
    float sd_0 = dot(rd_0, normalize(float3(0.30000001192092896f * sin(t_2 * 0.20000000298023224f), 0.25f, 1.0f)));
    float3 col_0 = mix(float3(0.89999997615814209f, 0.69999998807907104f, 0.5f), float3(0.15000000596046448f, 0.34999999403953552f, 0.89999997615814209f), float3(saturate(rd_0.y * 1.5f + 0.20000000298023224f)) ) * float3(0.80000001192092896f)  + float3(1.0f, 0.85000002384185791f, 0.60000002384185791f) * float3(pow(saturate(sd_0), 32.0f))  * float3(4.0f)  + float3(40.0f, 36.0f, 28.0f) * float3(smoothstep(0.99849998950958252f, 0.99919998645782471f, sd_0)) ;
    float _S9 = p_4.y;
    float3 col_1;
    if(_S9 < -0.25f)
    {
        float z_0 = 0.40000000596046448f / (- _S9 + 0.0010000000474974513f);
        col_1 = mix(float3(0.25f, 0.18000000715255737f, 0.10000000149011612f), float3(0.60000002384185791f, 0.5f, 0.30000001192092896f), float3(fbm_0(float2(p_4.x * z_0, z_0) * float2(1.5f) )) ) * float3(1.2000000476837158f) ;
    }
    else
    {
        col_1 = col_0;
    }
    int i_2 = int(0);
    for(;;)
    {
        if(i_2 < int(4))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_2);
        float3 _S10 = mix(col_1, rainbow_0(fi_0 * 0.20000000298023224f + 0.05000000074505806f) * float3((2.0f + fi_0 * 6.0f)) , float3(smoothstep(0.019999999552965164f, -0.019999999552965164f, length((p_4 - float2(-1.2000000476837158f + fi_0 * 0.80000001192092896f, -0.05000000074505806f + 0.10000000149011612f * sin(fi_0 * 2.0f))) / float2(0.2199999988079071f, 0.30000001192092896f)) - 1.0f)) );
        i_2 = i_2 + int(1);
        col_1 = _S10;
    }
    return col_1;
}

float3 acesFit_0(float3 x_0)
{
    return saturate(x_0 * (float3(2.5099999904632568f)  * x_0 + float3(0.029999999329447746f) ) / (x_0 * (float3(2.4300000667572021f)  * x_0 + float3(0.5899999737739563f) ) + float3(0.14000000059604645f) ));
}

float3 agxLike_0(float3 c_2)
{
    float3 v_0 = clamp((log2(max(c_2, float3(9.99999997475242708e-07f) )) + float3(12.470000267028809f) ) / float3(16.5f) , float3(0.0f) , float3(1.0f) );
    float3 _S11 = float3(2.0f) ;
    float3 _S12 = float3(3.0f) ;
    float3 s_3 = v_0 * v_0 * (_S12 - _S11 * v_0);
    float3 _S13 = float3(0.5f) ;
    return pow(s_3 * s_3 * (_S12 - _S11 * s_3) * _S13 + s_3 * _S13, float3(2.2000000476837158f, 2.2000000476837158f, 2.2000000476837158f));
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float _S14 = fragCoord_0.x;
    float _S15 = res_0.x;
    float panel_0 = floor(_S14 / _S15 * 4.0f);
    float3 _S16 = hdrScene_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , time_0);
    float3 col_2;
    if(panel_0 < 0.5f)
    {
        col_2 = saturate(_S16);
    }
    else
    {
        if(panel_0 < 1.5f)
        {
            col_2 = _S16 / (float3(1.0f)  + _S16);
        }
        else
        {
            if(panel_0 < 2.5f)
            {
                col_2 = acesFit_0(_S16);
            }
            else
            {
                col_2 = agxLike_0(_S16 * float3(1.5f) );
            }
        }
    }
    float3 _S17 = gammaOut_0(col_2);
    bool _S18;
    if((min(fract(_S14 / _S15 * 4.0f), 1.0f - fract(_S14 / _S15 * 4.0f)) * _S15 / 4.0f) < 1.0f)
    {
        _S18 = panel_0 > 0.5f;
    }
    else
    {
        _S18 = false;
    }
    float3 outc_0;
    if(_S18)
    {
        outc_0 = float3(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f);
    }
    else
    {
        outc_0 = _S17;
    }
    return float4(outc_0, 1.0f);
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
    float _S19 = pos_0.x;
    float _S20;
    if((u_2->flipY_0) > 0.5f)
    {
        _S20 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    pixelOutput_0 _S21 = { shade_0(float2(_S19, _S20), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S21;
}

