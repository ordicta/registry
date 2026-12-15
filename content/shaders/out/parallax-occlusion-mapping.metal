#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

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

float brickH_0(float2 uv_0)
{
    float2 _S8 = uv_0 * float2(4.0f, 8.0f);
    thread float2 b_0 = _S8;
    b_0.x = b_0.x + modf1_0(floor(_S8.y), 2.0f) * 0.5f;
    float2 f_1 = fract(b_0);
    float _S9 = f_1.x;
    float _S10 = f_1.y;
    return smoothstep(0.059999998658895493f, 0.14000000059604645f, min(min(_S9, 1.0f - _S9) * 2.0f, min(_S10, 1.0f - _S10) * 4.0f)) * (0.85000002384185791f + 0.15000000596046448f * fbm_0(uv_0 * float2(20.0f) ));
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float sh_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(sin(time_0 * 0.30000001192092896f) * 1.5f, 1.6000000238418579f, -1.0f + time_0 * 0.10000000149011612f);
    float3 rd_0 = normalize(float3(uv_1.x, uv_1.y - 0.55000001192092896f, 1.2000000476837158f));
    float _S11 = rd_0.y;
    if(_S11 > -0.0099999997764825821f)
    {
        return float4(float3(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f), 1.0f);
    }
    float t_0 = -1.6000000238418579f / _S11;
    float3 v_0 = - rd_0;
    float2 tuv_0 = (ro_0 + rd_0 * float3(t_0) ).xz * float2(0.5f) ;
    float2 _S12 = float2(0.11999999731779099f) ;
    float2 delta_0 = - float2(v_0.x, v_0.z) / float2(max(v_0.y, 0.15000000596046448f))  * _S12 / float2(32.0f) ;
    float h_0 = 1.0f - brickH_0(tuv_0);
    int i_2 = int(0);
    float cur_0 = 0.0f;
    float2 cuv_0 = tuv_0;
    for(;;)
    {
        if(i_2 < int(32))
        {
        }
        else
        {
            break;
        }
        if(cur_0 >= h_0)
        {
            break;
        }
        float2 cuv_1 = cuv_0 + delta_0;
        float _S13 = 1.0f - brickH_0(cuv_1);
        float cur_1 = cur_0 + 0.03125f;
        int _S14 = i_2 + int(1);
        h_0 = _S13;
        i_2 = _S14;
        cur_0 = cur_1;
        cuv_0 = cuv_1;
    }
    float2 prevUv_0 = cuv_0 - delta_0;
    float after_0 = h_0 - cur_0;
    float2 fuv_0 = mix(cuv_0, prevUv_0, float2((after_0 / (after_0 - (1.0f - brickH_0(prevUv_0) - cur_0 + 0.03125f) + 9.9999997473787516e-06f))) );
    float2 _S15 = float2(0.0040000001899898052f, 0.0f);
    float2 _S16 = float2(0.0f, 0.0040000001899898052f);
    float2 g_0 = float2(brickH_0(fuv_0 + _S15) - brickH_0(fuv_0 - _S15), brickH_0(fuv_0 + _S16) - brickH_0(fuv_0 - _S16)) / float2(0.0080000003799796104f) ;
    float3 n_0 = normalize(float3(- g_0.x * 0.11999999731779099f * 2.0f, 1.0f, - g_0.y * 0.11999999731779099f * 2.0f));
    float bh_0 = brickH_0(fuv_0);
    float _S17 = fuv_0.y * 8.0f;
    float3 brick_0 = mix(float3(0.55000001192092896f, 0.20000000298023224f, 0.11999999731779099f), float3(0.69999998807907104f, 0.34999999403953552f, 0.20000000298023224f), float3(hash21_0(floor(float2(fuv_0.x * 4.0f + modf1_0(floor(_S17), 2.0f) * 0.5f, _S17)))) ) * float3((0.85000002384185791f + 0.30000001192092896f * fbm_0(fuv_0 * float2(30.0f) ))) ;
    float3 mortar_0 = float3(0.55000001192092896f, 0.52999997138977051f, 0.5f);
    float3 alb_0;
    if(bh_0 < 0.5f)
    {
        alb_0 = mortar_0;
    }
    else
    {
        alb_0 = brick_0;
    }
    float3 l_0 = normalize(float3(0.5f, 0.69999998807907104f, 0.40000000596046448f));
    float2 _S18 = l_0.xz / float2(max(l_0.y, 0.10000000149011612f))  * _S12 / float2(12.0f) ;
    i_2 = int(1);
    float2 suv_0 = fuv_0;
    for(;;)
    {
        if(i_2 <= int(12))
        {
        }
        else
        {
            sh_0 = 1.0f;
            break;
        }
        float2 suv_1 = suv_0 + _S18;
        float _S19 = 1.0f - bh_0;
        if((brickH_0(suv_1)) > (bh_0 + _S19 * 0.0f + float(i_2) / 12.0f * _S19 + 0.019999999552965164f))
        {
            sh_0 = 0.34999999403953552f;
            break;
        }
        i_2 = i_2 + int(1);
        suv_0 = suv_1;
    }
    return float4(gammaOut_0(alb_0 * float3((0.25f + 0.85000002384185791f * saturate(dot(n_0, l_0)) * sh_0))  * float3((1.0f - 0.60000002384185791f * (1.0f - exp(-0.029999999329447746f * t_0 * t_0)))) ), 1.0f);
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
    float _S20 = pos_0.x;
    float _S21;
    if((u_2->flipY_0) > 0.5f)
    {
        _S21 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S21 = pos_0.y;
    }
    pixelOutput_0 _S22 = { shade_0(float2(_S20, _S21), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S22;
}

