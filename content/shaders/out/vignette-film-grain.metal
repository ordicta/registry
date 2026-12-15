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

float3 vgScene_0(float2 p_4, float t_0)
{
    float _S8 = p_4.y;
    float3 _S9 = mix(mix(float3(0.94999998807907104f, 0.69999998807907104f, 0.44999998807907104f), float3(0.30000001192092896f, 0.44999998807907104f, 0.75f), float3(saturate(_S8 * 0.80000001192092896f + 0.40000000596046448f)) ), float3(1.0f, 0.94999998807907104f, 0.80000001192092896f), float3(smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_4 - float2(0.60000002384185791f, 0.34999999403953552f)) - 0.18000000715255737f)) );
    float _S10 = p_4.x;
    float h2_0 = -0.20000000298023224f + 0.10000000149011612f * sin(_S10 * 2.5999999046325684f + 2.0f) + 0.039999999105930328f * fbm_0(float2(_S10 * 6.0f, 3.0f));
    float3 col_0;
    if(_S8 < (0.15000000596046448f + 0.11999999731779099f * sin(_S10 * 1.7000000476837158f) + 0.05000000074505806f * fbm_0(float2(_S10 * 4.0f, 1.0f))))
    {
        col_0 = float3(0.44999998807907104f, 0.37999999523162842f, 0.44999998807907104f);
    }
    else
    {
        col_0 = _S9;
    }
    if(_S8 < h2_0)
    {
        col_0 = mix(float3(0.20000000298023224f, 0.30000001192092896f, 0.15000000596046448f), float3(0.34999999403953552f, 0.41999998688697815f, 0.20000000298023224f), float3(fbm_0(p_4 * float2(5.0f) )) );
    }
    float2 bc_0 = p_4 - float2(-0.69999998807907104f + 0.10000000149011612f * sin(t_0 * 0.30000001192092896f), 0.55000001192092896f);
    float _S11 = bc_0.x;
    bool _S12;
    if((abs(bc_0.y - 0.059999998658895493f * abs(sin(_S11 * 12.0f + t_0 * 4.0f))) - 0.0080000003799796104f) < 0.0f)
    {
        _S12 = (abs(_S11)) < 0.11999999731779099f;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_0 = float3(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f);
    }
    return col_0;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 v_0 = fragCoord_0 / res_0 - float2(0.5f) ;
    float vig_0 = 1.0f - dot(v_0, v_0) * 1.2999999523162842f;
    float3 col_1 = vgScene_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , time_0) * float3((smoothstep(0.0f, 1.0f, vig_0) * 0.85000002384185791f + 0.15000000596046448f * vig_0)) ;
    float frame_0 = floor(time_0 * 24.0f);
    return float4(saturate(col_1 + float3(((hash21_0(fragCoord_0 + float2(frame_0 * 17.0f, frame_0 * 31.0f)) - 0.5f) * 0.15999999642372131f * (1.0f - abs(dot(col_1, float3(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f)) * 2.0f - 1.0f) * 0.69999998807907104f))) ), 1.0f);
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
    float _S13 = pos_0.x;
    float _S14;
    if((u_2->flipY_0) > 0.5f)
    {
        _S14 = (&kernelContext_0)->u_1->resolution_0.y - pos_0.y;
    }
    else
    {
        _S14 = pos_0.y;
    }
    pixelOutput_0 _S15 = { shade_0(float2(_S13, _S14), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S15;
}

