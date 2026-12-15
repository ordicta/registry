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

float sdBox3_0(float3 p_4, float3 b_0)
{
    float3 q_2 = abs(p_4) - b_0;
    return length(max(q_2, float3(0.0f) )) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

float3 gradeScene_0(float2 p_5, float t_0)
{
    float3 rd_0 = normalize(float3(p_5, 1.5f));
    float3 col_0 = mix(float3(0.75f, 0.80000001192092896f, 0.85000002384185791f), float3(0.25f, 0.44999998807907104f, 0.80000001192092896f), float3(saturate(rd_0.y * 2.0f)) ) + float3(1.0f, 0.89999997615814209f, 0.69999998807907104f) * float3(pow(saturate(dot(rd_0, normalize(float3(-0.40000000596046448f, 0.30000001192092896f, 1.0f)))), 80.0f))  * float3(0.80000001192092896f) ;
    float _S8 = p_5.x;
    float near_0 = 0.10000000149011612f * sin(_S8 * 1.2999999523162842f + t_0 * 0.10000000149011612f) - 0.25f;
    float _S9 = p_5.y;
    float3 col_1;
    if(_S9 < (0.11999999731779099f * sin(_S8 * 2.0f + 1.0f) + 0.05000000074505806f * sin(_S8 * 5.3000001907348633f) + 0.10000000149011612f))
    {
        col_1 = mix(float3(0.34999999403953552f, 0.44999998807907104f, 0.40000000596046448f), float3(0.5f, 0.55000001192092896f, 0.5f), float3(fbm_0(float2(_S8 * 3.0f, _S9 * 6.0f))) );
    }
    else
    {
        col_1 = col_0;
    }
    if(_S9 < near_0)
    {
        col_1 = mix(float3(0.15000000596046448f, 0.34999999403953552f, 0.11999999731779099f), float3(0.40000000596046448f, 0.5f, 0.20000000298023224f), float3(fbm_0(float2(_S8 * 4.0f, _S9 * 8.0f))) );
    }
    float2 q_3 = p_5 - float2(0.60000002384185791f, -0.05000000074505806f);
    float house_0 = sdBox3_0(float3(q_3 - float2(0.0f, -0.11999999731779099f), 0.0f), float3(0.25f, 0.15000000596046448f, 1.0f));
    float _S10 = abs(q_3.x);
    float _S11 = q_3.y;
    bool _S12;
    if((_S10 + (_S11 - 0.029999999329447746f) * 1.2000000476837158f - 0.25f) < 0.0f)
    {
        _S12 = _S11 > 0.0f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = float3(0.55000001192092896f, 0.15000000596046448f, 0.10000000149011612f);
    }
    if(house_0 < 0.0f)
    {
        col_1 = float3(0.85000002384185791f, 0.80000001192092896f, 0.64999997615814209f);
    }
    if(_S10 < 0.05000000074505806f)
    {
        _S12 = _S11 < -0.11999999731779099f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = _S11 > -0.27000001072883606f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = float3(0.30000001192092896f, 0.18000000715255737f, 0.10000000149011612f);
    }
    float2 tc_0 = p_5 - float2(-0.80000001192092896f, -0.10000000149011612f);
    if((abs(tc_0.x)) < 0.029999999329447746f)
    {
        _S12 = (tc_0.y) < 0.0f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = (tc_0.y) > -0.25f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = float3(0.30000001192092896f, 0.20000000298023224f, 0.11999999731779099f);
    }
    if((length((tc_0 - float2(0.0f, 0.079999998211860657f)) * float2(1.0f, 0.80000001192092896f)) - 0.20000000298023224f - 0.029999999329447746f * fbm_0(tc_0 * float2(10.0f) )) < 0.0f)
    {
        col_1 = float3(0.11999999731779099f, 0.37999999523162842f, 0.15000000596046448f);
    }
    return col_1;
}

float3 warmGrade_0(float3 c_1)
{
    return saturate(c_1 * float3(1.1499999761581421f, 0.98000001907348633f, 0.77999997138977051f) + float3(0.059999998658895493f, 0.019999999552965164f, -0.019999999552965164f) * float3((1.0f - dot(c_1, float3(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f)))) );
}

float3 tealOrange_0(float3 c_2)
{
    float3 _S13 = float3(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f);
    float l_0 = dot(c_2, _S13);
    float3 g_0 = c_2 + float3(0.0f, 0.11999999731779099f, 0.15999999642372131f) * float3((1.0f - l_0))  + float3(0.15999999642372131f, 0.059999998658895493f, -0.10000000149011612f) * float3(l_0) ;
    float lg_0 = dot(g_0, _S13);
    return saturate(mix(float3(lg_0, lg_0, lg_0), g_0, float3(1.2000000476837158f) ));
}

float3 fadedFilm_0(float3 c_3)
{
    float l_1 = dot(c_3, float3(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f));
    return saturate(mix(float3(l_1, l_1, l_1), c_3, float3(0.55000001192092896f) ) * float3(0.75f)  + float3(0.15999999642372131f)  + float3(0.019999999552965164f, 0.0099999997764825821f, 0.029999999329447746f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float3 c_4 = gradeScene_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , time_0);
    float _S14 = fragCoord_0.x;
    float _S15 = res_0.x;
    float panel_0 = floor(_S14 / _S15 * 4.0f);
    float3 g_1;
    if(panel_0 < 0.5f)
    {
        g_1 = c_4;
    }
    else
    {
        if(panel_0 < 1.5f)
        {
            g_1 = warmGrade_0(c_4);
        }
        else
        {
            if(panel_0 < 2.5f)
            {
                g_1 = tealOrange_0(c_4);
            }
            else
            {
                g_1 = fadedFilm_0(c_4);
            }
        }
    }
    bool _S16;
    if((min(fract(_S14 / _S15 * 4.0f), 1.0f - fract(_S14 / _S15 * 4.0f)) * _S15 / 4.0f) < 1.0f)
    {
        _S16 = panel_0 > 0.5f;
    }
    else
    {
        _S16 = false;
    }
    if(_S16)
    {
        g_1 = float3(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f);
    }
    return float4(g_1, 1.0f);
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
    float _S17 = pos_0.x;
    float _S18;
    if((u_2->flipY_0) > 0.5f)
    {
        _S18 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S18 = pos_0.y;
    }
    pixelOutput_0 _S19 = { shade_0(float2(_S17, _S18), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S19;
}

