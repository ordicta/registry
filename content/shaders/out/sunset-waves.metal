#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = fragCoord_0 / res_0;
    float _S1 = uv_0.y;
    float _S2 = length((uv_0 - float2(0.5f, 0.55000001192092896f)) * float2(res_0.x / res_0.y, 1.0f));
    float3 _S3 = mix(mix(float3(1.0f, 0.55000001192092896f, 0.30000001192092896f), float3(0.25f, 0.10000000149011612f, 0.34999999403953552f), float3(_S1) ) + float3(1.0f, 0.69999998807907104f, 0.40000000596046448f) * float3(exp(- _S2 * 6.0f))  * float3(0.80000001192092896f) , float3(1.0f, 0.94999998807907104f, 0.80000001192092896f), float3(smoothstep(0.079999998211860657f, 0.075000002980232239f, _S2)) );
    int i_0 = int(0);
    float3 col_0 = _S3;
    for(;;)
    {
        if(i_0 < int(7))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S4 = uv_0.x;
        float y_0 = 0.5f - fi_0 * 0.070000000298023224f + 0.014999999664723873f * sin(_S4 * (8.0f + fi_0 * 3.0f) + time_0 * (0.5f + fi_0 * 0.30000001192092896f)) + 0.0080000003799796104f * sin(_S4 * 23.0f - time_0 * (1.0f + fi_0 * 0.40000000596046448f));
        float3 _S5 = mix(col_0, mix(float3(0.55000001192092896f, 0.25f, 0.40000000596046448f), float3(0.05000000074505806f, 0.05000000074505806f, 0.15000000596046448f), float3((fi_0 / 6.0f)) ), float3(smoothstep(y_0 + 0.0030000000260770321f, y_0 - 0.0030000000260770321f, _S1)) );
        i_0 = i_0 + int(1);
        col_0 = _S5;
    }
    return float4(col_0, 1.0f);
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
    float _S6 = pos_0.x;
    float _S7;
    if((u_1->flipY_0) > 0.5f)
    {
        _S7 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S7 = pos_0.y;
    }
    pixelOutput_0 _S8 = { shade_0(float2(_S6, _S7), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S8;
}

